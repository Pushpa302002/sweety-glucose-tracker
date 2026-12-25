import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const getToday = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function Readings() {
  const [readings, setReadings] = useState([]);
  const [message, setMessage] = useState("Loading readings...");
  const [editId, setEditId] = useState(null);

  const [readingDate, setReadingDate] = useState("");
  const [slot, setSlot] = useState("");
  const [glucoseValue, setGlucoseValue] = useState("");

  const navigate = useNavigate();

  const fetchReadings = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/readings/all",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setReadings(data.readings || []);
        setMessage("");
      } else {
        setMessage(data.message || "Failed to load readings");
      }
    } catch (error) {
      console.error(error);
      setMessage("Server connection failed");
    }
  };

  useEffect(() => {
    fetchReadings();
  }, []);

  const handleEdit = (reading) => {
    setEditId(reading.id);
    setReadingDate(
      String(reading.reading_date).slice(0, 10)
    );
    setSlot(reading.slot);
    setGlucoseValue(reading.glucose_value);
    setMessage("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (readingDate > getToday()) {
      setMessage("Future dates are not allowed");
      return;
    }

    if (
      !Number.isInteger(Number(glucoseValue)) ||
      Number(glucoseValue) < 40 ||
      Number(glucoseValue) > 600
    ) {
      setMessage(
        "Glucose value must be a whole number between 40 and 600"
      );
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/readings/${editId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            reading_date: readingDate,
            slot,
            glucose_value: Number(glucoseValue)
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setEditId(null);
        await fetchReadings();
        setMessage("Reading updated successfully!");
      } else {
        setMessage(data.message || "Update failed");
      }
    } catch (error) {
      console.error(error);
      setMessage("Server connection failed");
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this reading?"
      )
    ) {
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `http://localhost:5000/api/readings/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        if (editId === id) setEditId(null);
        await fetchReadings();
        setMessage("Reading deleted successfully!");
      } else {
        setMessage(data.message || "Delete failed");
      }
    } catch (error) {
      console.error(error);
      setMessage("Server connection failed");
    }
  };

  return (
    <div className="auth-container">
      <h2>All Glucose Readings</h2>

      {message && <p role="status">{message}</p>}

      {editId !== null && (
        <form onSubmit={handleUpdate}>
          <h3>Edit Glucose Reading</h3>

          <label>Reading Date</label>
          <input
            type="date"
            value={readingDate}
            max={getToday()}
            onChange={(e) =>
              setReadingDate(e.target.value)
            }
            required
          />

          <label>Reading Slot</label>
          <select
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
            required
          >
            <option value="Morning fasting">
              Morning fasting
            </option>

            <option value="After breakfast">
              After breakfast
            </option>

            <option value="After lunch">
              After lunch
            </option>

            <option value="After dinner">
              After dinner
            </option>
          </select>

          <label>Glucose Value (mg/dL)</label>
          <input
            type="number"
            min="40"
            max="600"
            step="1"
            value={glucoseValue}
            onChange={(e) =>
              setGlucoseValue(e.target.value)
            }
            required
          />

          <button type="submit">
            Save Changes
          </button>

          <button
            type="button"
            onClick={() => {
              setEditId(null);
              setMessage("");
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {readings.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Slot</th>
              <th>Glucose Value</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {readings.map((reading) => (
              <tr key={reading.id}>
                <td>
                  {String(reading.reading_date).slice(0, 10)}
                </td>

                <td>{reading.slot}</td>

                <td>
                  {reading.glucose_value} mg/dL
                </td>

                <td>
                  <button
                    onClick={() => handleEdit(reading)}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(reading.id)
                    }
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        !message && <p>No readings found!</p>
      )}

      <button
        onClick={() => navigate("/dashboard")}
      >
        Back to Dashboard
      </button>
    </div>
  );
}

export default Readings;
