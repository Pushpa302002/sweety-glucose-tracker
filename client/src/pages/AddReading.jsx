
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddReading() {
    const [readingDate, setReadingDate] = useState("");
    const [slot, setSlot] = useState("Morning fasting");
    const [glucoseValue, setGlucoseValue] = useState("");
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        const token = localStorage.getItem("token");

        if (!token) {
            navigate("/login");
            return;
        }

        if (glucoseValue < 40 || glucoseValue > 600) {
            setMessage("Glucose value must be between 40 and 600!");
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:5000/api/readings/add",
                {
                    method: "POST",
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
                setMessage("Glucose reading added successfully!");
                setReadingDate("");
                setGlucoseValue("");
            } else {
                setMessage(data.message || "Failed to add reading!");
            }
        } catch (error) {
            setMessage("Server connection failed!");
            console.error(error);
        }
    };

    return (
        <div className="auth-container">
            <h2>Add Glucose Reading</h2>

            <form onSubmit={handleSubmit}>
                <label>Reading Date</label>
                <input
                    type="date"
                    value={readingDate}
                    onChange={(e) => setReadingDate(e.target.value)}
                    required
                />

                <label>Reading Slot</label>
                <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                >
                    <option>Morning fasting</option>
                    <option>After breakfast</option>
                    <option>After lunch</option>
                    <option>After dinner</option>
                </select>

                <label>Glucose Value (mg/dL)</label>
                <input
                    type="number"
                    placeholder="Enter glucose value"
                    min="40"
                    max="600"
                    value={glucoseValue}
                    onChange={(e) => setGlucoseValue(e.target.value)}
                    required
                />

                <button type="submit">Save Reading</button>

                {message && <p>{message}</p>}
            </form>

            <button onClick={() => navigate("/dashboard")}>
                Back to Dashboard
            </button>
        </div>
    );
}

export default AddReading;
