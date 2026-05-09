import React, { useState, useContext } from "react";
import { GlobalContext } from "../context/GlobalState";

function Addtransaction() {
  const [text, setText] = useState("");
  const [amount, setAmount] = useState(0);

  const { addtransaction } = useContext(GlobalContext);

  const onSubmit = e => {
    e.preventDefault();

    const newTransaction = {
      id: Date.now(),
      text,
      amount: +amount
    };

    addtransaction(newTransaction);
  };

  return (
    <div>
      <h3>Add Transaction</h3>
      <form onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Enter text"
          onChange={e => setText(e.target.value)}
        />
        <input
          type="number"
          placeholder="Enter amount"
          onChange={e => setAmount(e.target.value)}
        />
        <button>Add</button>
      </form>
    </div>
  );
}

export default Addtransaction;