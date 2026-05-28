import { AppSidebar } from "#/components/dashboards";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "#/components/ui/breadcrumb";
import { Separator } from "#/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import { Link, useLocation } from "@tanstack/react-router";

interface IProps {
	children: React.ReactNode;
}

// Map parent routes to labels
const parentRouteLabels: Record<string, string> = {
	"/dashboard/clients": "Clients",
	"/dashboard/contracts": "Contracts",
	"/dashboard/projects": "Projects",
};

// Check if string is a UUID
function isUUID(str: string): boolean {
	const uuidRegex =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
	return uuidRegex.test(str);
}

// Format a path segment to a readable label
function formatSegment(segment: string): string {
	// If it's a UUID, return "Details"
	if (isUUID(segment)) {
		return "Details";
	}
	// Otherwise format normally
	return segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function DynamicBreadcrumbs() {
	// useLocation is reactive and triggers re-renders on navigation
	const location = useLocation();
	const currentPath = location.pathname;

	const pathSegments = currentPath.split("/").filter(Boolean);
	// Remove "dashboard" from segments since we handle it specially
	const relevantSegments = pathSegments.filter((seg) => seg !== "dashboard");

	const isHome = currentPath === "/dashboard";

	// Get the current page label
	const getCurrentLabel = () => {
		if (relevantSegments.length === 0) return "Dashboard";

		const lastSegment = relevantSegments[relevantSegments.length - 1];

		// Check if this is a known parent route
		const parentPath = `/dashboard/${relevantSegments.join("/")}`;
		if (parentRouteLabels[parentPath]) {
			return parentRouteLabels[parentPath];
		}

		// For dynamic routes (e.g., client ID), show "Details"
		return formatSegment(lastSegment);
	};

	// Get parent section label and link (for dynamic routes like /clients/[id])
	const getParentSection = () => {
		if (relevantSegments.length < 2) return null;

		const parentSegment = relevantSegments[relevantSegments.length - 2];
		const parentPath = `/dashboard/${parentSegment}`;

		return {
			label: parentRouteLabels[parentPath] || formatSegment(parentSegment),
			to: parentPath,
		};
	};

	const currentLabel = getCurrentLabel();
	const parentSection = getParentSection();
	const isListPage =
		relevantSegments.length === 1 &&
		parentRouteLabels[`/dashboard/${relevantSegments[0]}`];

	return (
		<Breadcrumb>
			<BreadcrumbList>
				{/* Home */}
				<BreadcrumbItem className="hidden md:block">
					{isHome ? (
						<BreadcrumbPage>Home</BreadcrumbPage>
					) : (
						<Link to="/dashboard">
							<BreadcrumbLink asChild>
								<span className="cursor-pointer">Home</span>
							</BreadcrumbLink>
						</Link>
					)}
				</BreadcrumbItem>

				{/* List page (e.g., /dashboard/clients) */}
				{isListPage && (
					<>
						<BreadcrumbSeparator className="hidden md:block" />
						<BreadcrumbItem>
							<BreadcrumbPage>{currentLabel}</BreadcrumbPage>
						</BreadcrumbItem>
					</>
				)}

				{/* Dynamic route (e.g., /dashboard/clients/[id]) */}
				{parentSection && (
					<>
						<BreadcrumbSeparator className="hidden md:block" />
						<BreadcrumbItem className="hidden md:block">
							<Link to={parentSection.to}>
								<BreadcrumbLink asChild>
									<span className="cursor-pointer">{parentSection.label}</span>
								</BreadcrumbLink>
							</Link>
						</BreadcrumbItem>
						<BreadcrumbSeparator className="hidden md:block" />
						<BreadcrumbItem>
							<BreadcrumbPage>{currentLabel}</BreadcrumbPage>
						</BreadcrumbItem>
					</>
				)}
			</BreadcrumbList>
		</Breadcrumb>
	);
}

export const DashboardWrapper: React.FC<IProps> = ({ children }) => {
	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset>
				<header className="flex h-16 shrink-0 items-center gap-2">
					<div className="flex items-center gap-2 px-4">
						<SidebarTrigger className="-ml-1" />
						<Separator
							orientation="vertical"
							className="mr-2 data-[orientation=vertical]:h-4"
						/>
						<DynamicBreadcrumbs />
					</div>
				</header>
				<div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
			</SidebarInset>
		</SidebarProvider>
	);
};
