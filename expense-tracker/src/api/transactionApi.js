import axios from "axios";

const API_URL = "https://jsonplaceholder.typicode.com/posts"; // fake API

export const getTransactions = async () => {
  const res = await axios.get(API_URL);

  // convert fake data to our format
  return res.data.slice(0, 5).map((item) => ({
    id: item.id,
    text: item.title,
    amount: Math.random() > 0.5 ? 1000 : -500,
    category: "randomCategory",
    date: new Date().toISOString()
  }));
};