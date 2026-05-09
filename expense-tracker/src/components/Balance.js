import React, { useContext } from "react";
import { GlobalContext } from "../context/GlobalState";

function Balance() {
  const { transactions } = useContext(GlobalContext);

  const amounts = transactions.map(t => t.amount);
  const total = amounts.reduce((acc, item) => acc + item, 0);

  return (
    <div>
      <h3>Your Balance</h3>
      <h2>₹{total}</h2>
    </div>
  );
}

export default Balance;