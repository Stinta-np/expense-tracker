// import Balance from "../components/Balance";
// import IncomeExpense from "../components/IncomeExpense";
// import TransactionList from "../components/TransactionList";
// import AddTransaction from "../components/AddTransaction";
// import { useNavigate } from "react-router-dom";
// import { useEffect } from "react";
// import { useNavigate } from "react-router-dom";

// useEffect(() => {
//   const user = localStorage.getItem("user");
//   if (!user) {
//     navigate("/");
//   }
// }, []);

// function Home() {
//   const navigate = useNavigate();
//   const user = localStorage.getItem("user");

//   const logout = () => {
//     localStorage.removeItem("user");
//     navigate("/");
//   };

//   return (
//     <div style={{ textAlign: "center" }}>
//       <h2>Welcome, {user}</h2>
//       <button onClick={logout}>Logout</button>

//       <Balance />
//       <IncomeExpense />
//       <TransactionList />
//       <AddTransaction />
//     </div>
//   );
// }

// export default Home;