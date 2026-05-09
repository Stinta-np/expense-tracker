import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

function MonthlyChart({ data }) {
  const chartData = {
    labels: [
      "Jan","Feb","Mar","Apr","May","Jun",
      "Jul","Aug","Sep","Oct","Nov","Dec"
    ],
    datasets: [
      {
        label: "Monthly Balance",
        data: data,
        backgroundColor: "#3b82f6"
      }
    ]
  };

  return (
    <div className="bg-white p-4 rounded shadow mb-4">
      <h3 className="mb-2 font-semibold">Monthly Report</h3>
      <Bar data={chartData} />
    </div>
  );
}

export default MonthlyChart;