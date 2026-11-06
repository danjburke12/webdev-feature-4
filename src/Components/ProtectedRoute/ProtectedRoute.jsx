import { useNavigate } from "react-router";
import { checkUser } from "../../Common/Services/Auth/AuthService";

export default function ProtectedRoute({ element: Component }) {
    // bring in useNavigate for the button
    const navigate = useNavigate();

    // show the page if the user is logged in.
    if (checkUser()) {
        return <Component />;
    }

    // if the user is not logged in show the unauthorized message and return button
    return (
        <div>
            <p>Unauthorized!</p>
            <button onClick={() => navigate("/", { replace: true })}>Go Back.</button>
        </div>
    )
}