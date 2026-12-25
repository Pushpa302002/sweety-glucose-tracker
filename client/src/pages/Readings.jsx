

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Readings() {
    const [readings, setReadings] = useState([]);
    const [message, setMessage] = useState("Loading readings...");
    const [editId, setEditId] = useState(null);
    const [readingDate, setReadingDate] = useState("");
    const [slot, setSlot] = useState("");
    const [glucoseValue, setGlucoseValue] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        fetchReadings();
    }, []);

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
            setMessage(data.message || "Failed to load readings!");
        }
    } catch (error) {
        console.error("Fetch Error:", error);
        setMessage("Server connection failed!");
    }
};

    const handleEdit = (reading) => {
        setEditId(reading.id);
        setReadingDate(String(reading.reading_date).slice(0, 10));
        setSlot(reading.slot);
        setGlucoseValue(reading.glucose_value);
    };

    // Update only glucose value
    const handleUpdate = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (glucoseValue < 40 || glucoseValue > 600) {
        setMessage("Value must be between 40 and 600!");
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:5000/api/readings/${editId}/glucose`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    glucose_value: Number(glucoseValue)
                })
            }
        );

        const data = await response.json();

        if (response.ok) {
            setMessage("Glucose level updated successfully!");
            setEditId(null);
            await fetchReadings();
        } else {
            setMessage(data.message || "Update failed!");
        }
    } catch (error) {
    console.error("Update Error:", error);
    setMessage("Update failed!");
}
};
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this reading?")) {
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
                setMessage("Reading deleted successfully!");
                fetchReadings();
            } else {
                setMessage(data.message || "Delete failed!");
            }
        } catch (error) {
            setMessage("Server connection failed!");
        }
    };

    return (
        <div className="auth-container">
            <h2>All Glucose Readings</h2>

            {message && <p>{message}</p>}

            {editId !== null && (
                <form onSubmit={handleUpdate}>
                    <h3>Edit Glucose Reading</h3>

                    <label>Reading Date</label>
                    <input
                        type="date"
                        value={readingDate}
                        readOnly
                    />

                    <label>Reading Slot</label>
                    <select value={slot} disabled>
                        <option>{slot}</option>
                    </select>

                    <label>Glucose Value</label>
                    <input
                        type="number"
                        min="40"
                        max="600"
                        value={glucoseValue}
                        onChange={(e) => setGlucoseValue(e.target.value)}
                        required
                    />

                    <button type="submit">Save Changes</button>

                    <button
                        type="button"
                        onClick={() => setEditId(null)}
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
                                <td>{String(reading.reading_date).slice(0, 10)}</td>
                                <td>{reading.slot}</td>
                                <td>{reading.glucose_value} mg/dL</td>
                                <td>
                                    <button onClick={() => handleEdit(reading)}>
                                        Edit
                                    </button>

                                    <button onClick={() => handleDelete(reading.id)}>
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

            <button onClick={() => navigate("/dashboard")}>
                Back to Dashboard
            </button>
        </div>
    );
}

export default Readings;
