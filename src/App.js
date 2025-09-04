import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import SlotMachine from "./pages/TestPage";
import "./App.css";
import Loading from "./components/Loading";
import React from "react";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<React.Suspense fallback={<Loading/>}>
          <HomePage />
        </React.Suspense>} />
        <Route path="*" element={<React.Suspense fallback={<Loading/>}>
          <SlotMachine />
        </React.Suspense>}/>
      </Routes>
    </Router>
  );
}

export default App;
