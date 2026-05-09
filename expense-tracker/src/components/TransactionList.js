import React, { useContext } from "react";
import { GlobalContext } from "../context/GlobalState";

function TransactionList() {
  const { transactions } = useContext(GlobalContext);

  return (
    <div>
      <h3>History</h3>
      <ul>
        {transactions.map(t => (
          <li key={t.id}>
            {t.text} - ₹{t.amount}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TransactionList;