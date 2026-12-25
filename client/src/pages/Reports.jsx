import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getGlucoseStatus = (value) => {
  const glucose = Number(value);

  if (glucose < 70) return "Low";
  if (glucose <= 180) return "In Range";

  return "High";
};

const formatDate = (date) => {
  if (!date) return "-";
  return String(date).slice(0, 10);
};

function Reports() {
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(getToday());
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reportError, setReportError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [readings, setReadings] = useState([]);
  const [message, setMessage] = useState("");

  const fetchReadings = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/readings/all",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setReadings(data.readings || []);
      } else {
        setMessage(data.message || "Failed to fetch readings");
      }
    } catch (error) {
      console.error(error);
      setMessage("Server connection failed");
    }
  };

  useEffect(() => {
    fetchReadings();
  }, []);

  useEffect(() => {
    if (!selectedDate) return;

    const controller = new AbortController();

    const fetchReports = async () => {
      try {
        setLoading(true);
        setReportError("");
        setReports(null);

        const token = localStorage.getItem("token");

        const response = await fetch(
          `http://localhost:5000/api/reports/assignment?date=${selectedDate}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch reports"
          );
        }

        setReports(data.reports);
      } catch (error) {
        if (error.name !== "AbortError") {
          setReportError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReports();

    return () => controller.abort();
  }, [selectedDate]);

  // Existing history date filters

  const filteredReadings = readings.filter((reading) => {
    const date = formatDate(reading.reading_date);

    return (
      (!startDate || date >= startDate) &&
      (!endDate || date <= endDate)
    );
  });

  // History statistics

  const glucoseValues = filteredReadings.map((reading) =>
    Number(reading.glucose_value)
  );

  const total = glucoseValues.length;

  const average =
    total > 0
      ? (
          glucoseValues.reduce(
            (sum, value) => sum + value,
            0
          ) / total
        ).toFixed(1)
      : 0;

  const minimum =
    total > 0 ? Math.min(...glucoseValues) : 0;

  const maximum =
    total > 0 ? Math.max(...glucoseValues) : 0;

  // Graph data

  const chartData = [...filteredReadings]
    .sort(
      (a, b) =>
        new Date(a.reading_date) -
        new Date(b.reading_date)
    )
    .map((reading) => ({
      date: formatDate(reading.reading_date),
      glucose: Number(reading.glucose_value),
    }));

  // PDF download

  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("Sweety Glucose Report", 14, 20);

    doc.setFontSize(12);
    doc.text(`Total Readings: ${total}`, 14, 35);
    doc.text(`Average Glucose: ${average}`, 14, 43);
    doc.text(`Minimum Glucose: ${minimum}`, 14, 51);
    doc.text(`Maximum Glucose: ${maximum}`, 14, 59);

    autoTable(doc, {
      startY: 70,
      head: [
        ["Date", "Slot", "Glucose Value", "Status"],
      ],
      body: filteredReadings.map((reading) => [
        formatDate(reading.reading_date),
        reading.slot,
        reading.glucose_value,
        getGlucoseStatus(reading.glucose_value),
      ]),
    });

    doc.save("glucose-report.pdf");
  };

  // Mandatory assignment report card

  const renderReport = (title, report) => {
    if (!report) return null;

    return (
      <div className="report-card">
        <h3>{title}</h3>

        <p>
          <strong>Period:</strong>{" "}
          {formatDate(report.startDate)} to{" "}
          {formatDate(report.endDate)}
        </p>

        {Number(report.totalReadings) === 0 ? (
          <p>No readings available for this period.</p>
        ) : (
          <>
            <p>
              <strong>Total Readings:</strong>{" "}
              {report.totalReadings}
            </p>

            <p>
              <strong>Average Glucose:</strong>{" "}
              {Number(report.averageGlucose).toFixed(1)}
            </p>

            <p>
              <strong>Lowest Glucose:</strong>{" "}
              {report.lowestGlucose}
            </p>

            <p>
              <strong>Highest Glucose:</strong>{" "}
              {report.highestGlucose}
            </p>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="reports-container">
      <h1>Glucose Reports</h1>

      {/* Assignment reports */}

      <h2>Daily, Month-to-Date and Monthly Reports</h2>

      <div className="report-filters">
        <label>
          Select Report Date:
          <input
            type="date"
            value={selectedDate}
            max={getToday()}
            onChange={(e) =>
              setSelectedDate(e.target.value)
            }
          />
        </label>
      </div>

      {loading && <p>Loading reports...</p>}

      {reportError && <p>{reportError}</p>}

      {reports && (
        <>
          <div className="report-cards">
            {renderReport(
              "Daily Report",
              reports.daily
            )}

            {renderReport(
              "Month-to-Date Report",
              reports.monthToDate
            )}

            {renderReport(
              "Monthly Report (Previous Month)",
              reports.monthly
            )}
          </div>

          {/* Daily slot-wise readings */}

          <h2>Daily Slot-wise Readings</h2>

          {reports.daily.readings.length > 0 ? (
            <table border="1" width="100%">
              <thead>
                <tr>
                  <th>Slot</th>
                  <th>Glucose Value</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {reports.daily.readings.map(
                  (reading) => (
                    <tr key={reading.id}>
                      <td>{reading.slot}</td>

                      <td>{reading.glucose_value}</td>

                      <td>
                        {getGlucoseStatus(
                          reading.glucose_value
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          ) : (
            <p>
              No glucose readings recorded on this date.
            </p>
          )}
        </>
      )}

      <hr />

      {/* Existing history filters */}

      <h2>Glucose History Filters</h2>

      <div className="report-filters">
        <label>
          Start Date:
          <input
            type="date"
            value={startDate}
            max={endDate || getToday()}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
          />
        </label>

        <label>
          End Date:
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            max={getToday()}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
          />
        </label>

        <button
          onClick={() => {
            setStartDate("");
            setEndDate("");
          }}
        >
          Clear Filter
        </button>
      </div>

      {message && <p>{message}</p>}

      {/* Existing statistics */}

      <div className="report-cards">
        <div className="report-card">
          <h3>Total Readings</h3>
          <h2>{total}</h2>
        </div>

        <div className="report-card">
          <h3>Average Glucose</h3>
          <h2>{average}</h2>
        </div>

        <div className="report-card">
          <h3>Minimum Glucose</h3>
          <h2>{minimum}</h2>
        </div>

        <div className="report-card">
          <h3>Maximum Glucose</h3>
          <h2>{maximum}</h2>
        </div>
      </div>

      {/* Existing graph */}

      <h2>Glucose History Graph</h2>

      {chartData.length > 0 ? (
        <ResponsiveContainer
          width="100%"
          height={300}
        >
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, "auto"]} />
            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="glucose"
              name="Glucose Level"
              stroke="#ec4899"
              strokeWidth={2}
              dot={true}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <p>No readings available for selected dates.</p>
      )}

      <button onClick={downloadPDF}>
        Download PDF Report
      </button>

      {/* Existing history table */}

      <h2>Glucose History</h2>

      <table border="1" width="100%">
        <thead>
          <tr>
            <th>Date</th>
            <th>Slot</th>
            <th>Glucose Value</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {filteredReadings.length > 0 ? (
            filteredReadings.map((reading) => {
              const status = getGlucoseStatus(
                reading.glucose_value
              );

              return (
                <tr key={reading.id}>
                  <td>
                    {formatDate(reading.reading_date)}
                  </td>

                  <td>{reading.slot}</td>

                  <td>{reading.glucose_value}</td>

                  <td>
                    <span
                      className={`glucose-status ${
                        status === "Low"
                          ? "low"
                          : status === "High"
                          ? "high"
                          : "normal"
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="4">
                No readings available for selected dates.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <br />

      <button
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>
    </div>
  );
}

export default Reports;