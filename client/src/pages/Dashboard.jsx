import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const userName = localStorage.getItem("userName");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");

    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      <h2>Welcome, {userName || "User"}!</h2>

      <p>Manage your glucose readings here.</p>

      <div className="dashboard-buttons">
        <button onClick={() => navigate("/add-reading")}>
          Add Glucose Reading
        </button>

        <button onClick={() => navigate("/readings")}>
          View All Readings
        </button>

        <button onClick={() => navigate("/reports")}>
          View Reports
        </button>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
