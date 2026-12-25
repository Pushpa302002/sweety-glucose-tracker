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
const getGlucoseStatus = (value) => {
  const glucose = Number(value);

  if (glucose < 70) {
    return "Low";
  } else if (glucose <= 180) {
    return "In Range";
  } else {
    return "High";
  }
};
function Reports() {
  const navigate = useNavigate();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [readings, setReadings] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchReadings();
  }, []);

  const fetchReadings = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/readings/all",
        {
          method: "GET",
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
      console.log(error);
      setMessage("Server connection failed");
    }
  };

  // Filter readings by date

  const filteredReadings = readings.filter((reading) => {
    const date = String(reading.reading_date).slice(0, 10);

    return (
      (!startDate || date >= startDate) &&
      (!endDate || date <= endDate)
    );
  });

  // Calculate statistics

  const glucoseValues = filteredReadings.map((reading) =>
    Number(reading.glucose_value)
  );

  const total = glucoseValues.length;

  const average =
    total > 0
      ? (
          glucoseValues.reduce((sum, value) => sum + value, 0) /
          total
        ).toFixed(2)
      : 0;

  const minimum =
    total > 0 ? Math.min(...glucoseValues) : 0;

  const maximum =
    total > 0 ? Math.max(...glucoseValues) : 0;

  // Graph data

  const chartData = [...filteredReadings]
    .sort(
      (a, b) =>
        new Date(a.reading_date) - new Date(b.reading_date)
    )
    .map((reading) => ({
      date: String(reading.reading_date).slice(0, 10),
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
    head: [["Date", "Slot", "Glucose Value", "Status"]],
    body: filteredReadings.map((reading) => [
      String(reading.reading_date).slice(0, 10),
      reading.slot,
      reading.glucose_value,
      getGlucoseStatus(reading.glucose_value),
    ]),
  });

  doc.save("glucose-report.pdf");
};

  return (
    <div className="reports-container">
      <h1>Glucose Reports</h1>

      {/* Date filters */}

      <div className="report-filters">
        <label>
          Start Date:
          <input
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>

        <label>
          End Date:
          <input
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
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

      {/* Statistics cards */}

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

      {/* Glucose graph */}

      <h2>Glucose History Graph</h2>

      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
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

      {/* History table */}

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
              {String(reading.reading_date).slice(0, 10)}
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
          No readings available for selected dates
        </td>
      </tr>
    )}
  </tbody>
</table>

      <br />

      <button onClick={() => navigate("/dashboard")}>
        Back to Dashboard
      </button>
    </div>
  );
}

export default Reports;