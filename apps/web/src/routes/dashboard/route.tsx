import { DashboardWrapper } from "#/components/shared/dashboard-wrapper";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<DashboardWrapper>
			<Outlet />
		</DashboardWrapper>
	);
}
