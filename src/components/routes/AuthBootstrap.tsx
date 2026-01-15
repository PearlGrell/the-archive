import api from "@/helpers/api_client";
import useUserStore from "@/stores/user.store";
import React from "react";

export const AuthBootstrap = ({ children } : { children: React.ReactNode }) => {
    const user = useUserStore((state) => state.user);
    const bootstrapped = useUserStore((state) => state.bootstrapped);
    const setUser = useUserStore((state) => state.setUser);
    const setBootstrapped = useUserStore((state) => state.setBootstrapped);

    React.useEffect(() => {
        if (bootstrapped) return;
        let cancelled = false;

        const bootstrap = async () => {
            try {
                const cached = localStorage.getItem("user");
                if (cached && !user) {
                    try {
                        setUser(JSON.parse(cached));
                    } catch (e) {
                        console.warn("Failed to parse cached user", e);
                    }
                }

                const res = await api.post("/auth/refresh");
                if (res.status === 200) {
                    const accessToken = res.data.accessToken;
                    localStorage.setItem("accessToken", accessToken);
                    const userRes = await api.get("/auth/me");
                    if (userRes.status === 200 && !cancelled) {
                        const freshUser = {
                            id: userRes.data.id,
                            penname: userRes.data.penname,
                            email: userRes.data.email,
                        };
                        setUser(freshUser);
                        localStorage.setItem("user", JSON.stringify(freshUser));
                    }
                }
            } catch (error) {
                console.error("Error during auth bootstrap:", error);
            } finally {
                if (!cancelled) setBootstrapped(true);
            }
        };

        bootstrap();

        return () => {
            cancelled = true;
        };
    }, [bootstrapped, user, setUser, setBootstrapped]);

    return <>{children}</>;
};