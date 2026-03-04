import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../Feature/Auth/Page/Login";
import Register from "../Feature/Auth/Page/Register";
import VerifyOtp from "../Feature/Auth/Page/VerifyOtp";
import Mainlayout from "./Mainlayout";
import EventsCard from "../Feature/Evenets/Components/EventsCard";
import DasboardCard from "../Feature/Dashboard/components/DasboardCard";
import GuestsCard from "../Feature/Guests/Components/GuestsCard";
import TransactionCard from "../Feature/transactions/Components/TransactionCard";
import ProtectRoute from "./ProtectRoute";

const AppRoute = () => {
  return (
    <BrowserRouter>
      <Routes>
      
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verifyOtp" element={<VerifyOtp />} />

     
        <Route element={<ProtectRoute allowedRoles={["admin"]} />}>
          <Route element={<Mainlayout />}>
            <Route path="/dashboard" element={<DasboardCard />} />
            <Route path="/event" element={<EventsCard />} />
            <Route path="/guest" element={<GuestsCard />} />
            <Route path="/transaction" element={<TransactionCard />} />
          </Route>
        </Route>

     
        <Route
          path="/unauthorized"
          element={<div>403 - Unauthorized</div>}
        />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoute;