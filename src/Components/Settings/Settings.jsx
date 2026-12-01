import { useState } from "react";
import { useNavigate } from "react-router";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  getCurrentUser,
  logoutUser,
} from "../../Common/Services/Auth/AuthService";
import { getTheme, setTheme } from "@/lib/theme";
import { Button } from "@/Components/ui/button";
import { Card, CardDescription, CardTitle } from "@/Components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/Components/ui/toggle-group";

// Settings page: theme preference and account actions.
const Settings = () => {
  const navigate = useNavigate();
  const [theme, setThemeState] = useState(getTheme);
  const email = getCurrentUser()?.get("email");

  const onThemeChange = (value) => {
    if (!value) return; // clicking the selected option keeps it selected
    setThemeState(value);
    setTheme(value);
  };

  const onLogout = async () => {
    try {
      await logoutUser();
    } finally {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <h1 className="loud-title mt-3 -mb-3 text-4xl sm:text-6xl">Settings</h1>

      <div className="grid gap-9 sm:grid-cols-2">
        <Card className="rise">
          <div className="flex flex-col gap-1">
            <CardTitle id="theme-label">Theme</CardTitle>
            <CardDescription>
              System follows your device's light or dark setting.
            </CardDescription>
          </div>
          <ToggleGroup
            type="single"
            value={theme}
            onValueChange={onThemeChange}
            aria-labelledby="theme-label"
            className="w-full"
          >
            <ToggleGroupItem value="light">
              <Sun aria-hidden="true" />
              Light
            </ToggleGroupItem>
            <ToggleGroupItem value="dark">
              <Moon aria-hidden="true" />
              Dark
            </ToggleGroupItem>
            <ToggleGroupItem value="system">
              <Monitor aria-hidden="true" />
              System
            </ToggleGroupItem>
          </ToggleGroup>
        </Card>

        <Card className="rise" style={{ "--i": 1 }}>
          <div className="flex flex-col gap-1">
            <CardTitle>Account</CardTitle>
            {email && (
              <CardDescription className="break-all">
                Signed in as {email}
              </CardDescription>
            )}
          </div>
          <Button variant="destructive" className="self-start" onClick={onLogout}>
            Log Out
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
