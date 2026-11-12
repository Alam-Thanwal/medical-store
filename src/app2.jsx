import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Medicines from "./pages/Medicines";
import ProtectedRoute from "./components/ProtectedRoute";
import Alerts from "./pages/Alerts";
import Billing from "./pages/Billing";
import Sales from "./pages/Sales";
import Udhaar from "./pages/Udhaar";


import "./App.css";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Login */}
        {/* <Route
          path="/login"
          element={<Login />}
        /> */}

        {/* Dashboard */}
        <Route
          path="/"
          element={

            <Dashboard />
            //  <ProtectedRoute>
            // </ProtectedRoute>

            // <ProtectedRoute>
            //   <Dashboard />
            // </ProtectedRoute>
          }
        />

        {/* Medicines */}
        <Route
          path="/medicines"
          element={
            <Medicines />
            // <ProtectedRoute>
            // </ProtectedRoute>

            //  <ProtectedRoute>
            //   <Medicines />
            // </ProtectedRoute>





          }
        />
        <Route
          path="/alerts"
          element={
            <Alerts />
            // <ProtectedRoute>
            // </ProtectedRoute>

            // <ProtectedRoute>
            //   <Alerts />
            // </ProtectedRoute>
          }
        />
        <Route
          path="/billing"
          element={
            <Billing />
            // <ProtectedRoute>
            // </ProtectedRoute>

            //  <ProtectedRoute>
            //   <Billing />
            // </ProtectedRoute>



          }
        />

        <Route
          path="/sales"
          element={
            <Sales />
            // <ProtectedRoute>
            // </ProtectedRoute>

            // <ProtectedRoute>
            //   <Sales />
            // </ProtectedRoute>
          }
        />

        <Route
          path="/udhaar"
          element={
            <Udhaar />
            // <ProtectedRoute>
            // </ProtectedRoute>

            // <ProtectedRoute>
            //   <Udhaar />
            // </ProtectedRoute>
          }
        />
       

      </Routes>


    </BrowserRouter>
  );
}

export default App;