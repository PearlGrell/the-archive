import api from "@/helpers/api_client";
import useUserStore from "@/stores/user.store";
import React from "react";

export const AuthBootstrap = ({ children } : { children: React.ReactNode }) => {
    const setUser = useUserStore((state) => state.setUser);
    const setBootstrapped = useUserStore((state) => state.setBootstrapped);

    React.useEffect(() => {
        const bootstrap = async () => {
            try {
                const res = await api.post("/auth/refresh");
                if (res.status === 200) {
                    const accessToken = res.data.accessToken;
                    localStorage.setItem("accessToken", accessToken);
                    const userRes = await api.get("/auth/me");
                    if (userRes.status === 200) {
                        setUser({
                            id: userRes.data.id,
                            penname: userRes.data.penname,
                            email: userRes.data.email,
                        });
                    }
                }
            } catch (error) {
                console.error("Error during auth bootstrap:", error);
            } finally {
                setBootstrapped(true);
            }
        };

        bootstrap();
    }, [setUser, setBootstrapped]);

    return <>{children}</>;
};