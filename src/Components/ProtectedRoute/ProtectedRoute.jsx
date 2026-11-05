import { useNavigate } from "react-router";
import { checkUser } from "../../Common/Services/Auth/AuthService";

export default function ProtectedRoute({ element: Component }) {
    const navigate = useNavigate();
    if (checkUser()) {
        return <Component />;
    }
    return (
        <div>
            <p>Unauthorized!</p>
            <button onClick={() => navigate("/", { replace: true })}>Go Back.</button>
        </div>
    )
}