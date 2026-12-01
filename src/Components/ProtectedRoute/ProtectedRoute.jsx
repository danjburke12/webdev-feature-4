import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { checkUser, verifySession } from "../../Common/Services/Auth/AuthService";

// Shows the page only to a logged-in user. Anyone else, including someone whose
// saved session has expired, is sent to the login page.
export default function ProtectedRoute({ element: Component }) {
    const loggedIn = checkUser();
    const [status, setStatus] = useState("checking"); // checking | valid | invalid

    useEffect(() => {
        let ignore = false;
        verifySession().then((ok) => {
            if (!ignore) setStatus(ok ? "valid" : "invalid");
        });
        return () => {
            ignore = true;
        };
    }, []);

    if (!loggedIn || status === "invalid") return <Navigate to="/" replace />;
    if (status === "checking") return null;
    return <Component />;
}
