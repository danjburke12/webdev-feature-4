import { useNavigate } from "react-router";
import { checkUser } from "../../Common/Services/Auth/AuthService";
import { Button } from "@/Components/ui/button";
import { Card } from "@/Components/ui/card";

export default function ProtectedRoute({ element: Component }) {
    // bring in useNavigate for the button
    const navigate = useNavigate();

    // show the page if the user is logged in.
    if (checkUser()) {
        return <Component />;
    }

    // if the user is not logged in show the unauthorized message and return button
    return (
        <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-8 px-4 py-10">
            <h1 className="loud-title text-4xl sm:text-5xl">Unauthorized!</h1>
            <Card className="rise">
                <p className="font-semibold">Log in to see this page.</p>
                <Button onClick={() => navigate("/", { replace: true })}>Go Back.</Button>
            </Card>
        </main>
    )
}