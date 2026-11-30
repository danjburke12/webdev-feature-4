import { Card } from "@/Components/ui/card";

// Shared frame for the login and register screens.
const AuthPage = ({ title, children }) => {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-8 px-4 py-10">
      <h1 className="loud-title text-5xl sm:text-6xl">{title}</h1>
      <Card className="rise">
        {children}
      </Card>
    </main>
  );
};

export default AuthPage;
