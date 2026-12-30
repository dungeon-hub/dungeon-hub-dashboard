import { inject } from "@angular/core";
import type { Routes } from "@angular/router";
import { Router } from "@angular/router";
import { authGuard } from "./core/guards/auth.guard";
import { AuthService } from "./core/services/auth.service";

export const routes: Routes = [
	{
		path: "",
		canActivate: [
			() => {
				const authService = inject(AuthService);
				const router = inject(Router);

				if (authService.isAuthenticated()) {
					return router.createUrlTree(["/dashboard"]);
				}
				return router.createUrlTree(["/login"]);
			},
		],
		children: [],
	},
	{
		path: "login",
		loadComponent: () =>
			import("./features/auth/login.component").then((m) => m.LoginComponent),
	},
	{
		path: "auth/callback",
		loadComponent: () =>
			import("./features/auth/auth-callback.component").then(
				(m) => m.AuthCallbackComponent,
			),
	},
	{
		path: "dashboard",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/dashboard/dashboard.component").then(
				(m) => m.DashboardComponent,
			),
	},
	{
		path: "server/:serverId/stats",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/server/server-stats.component").then(
				(m) => m.ServerStatsComponent,
			),
	},
	{
		path: "server/:serverId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/server/server-detail.component").then(
				(m) => m.ServerDetailComponent,
			),
	},
	{
		path: "server/:serverId/ticket-panels",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/ticket-panel/ticket-panel-list.component").then(
				(m) => m.TicketPanelListComponent,
			),
	},
	{
		path: "server/:serverId/ticket-panel/:panelId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/ticket-panel/ticket-panel-edit.component").then(
				(m) => m.TicketPanelEditComponent,
			),
	},

	{
		path: "server/:serverId/static-messages",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/static-message-list.component").then(
				(m) => m.StaticMessageListComponent,
			),
	},
	{
		path: "server/:serverId/static-message/:staticMessageId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/static-message-edit.component").then(
				(m) => m.StaticMessageEditComponent,
			),
	},
	{
		path: "server/:serverId/cnt-requests",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/cnt-request/cnt-request-list.component").then(
				(m) => m.CntRequestListComponent,
			),
	},
	{
		path: "server/:serverId/cnt-request/:requestId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/cnt-request/cnt-request-edit.component").then(
				(m) => m.CntRequestEditComponent,
			),
	},
	{
		path: "server/:serverId/skill-events",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/skill-event/skill-event-list.component").then(
				(m) => m.SkillEventListComponent,
			),
	},
	{
		path: "server/:serverId/skill-event/create",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/skill-event/skill-event-create.component").then(
				(m) => m.SkillEventCreateComponent,
			),
	},
	{
		path: "server/:serverId/skill-event/:eventId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/skill-event/skill-event-detail.component").then(
				(m) => m.SkillEventDetailComponent,
			),
	},
	{
		path: "server/:serverId/carry-types",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/carry-type/carry-type-list.component").then(
				(m) => m.CarryTypeListComponent,
			),
	},
	{
		path: "server/:serverId/carry-type/:carryTypeId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/carry-type/carry-type-detail.component").then(
				(m) => m.CarryTypeDetailComponent,
			),
	},
	{
		path: "server/:serverId/carry-type/:carryTypeId/carry-tier/:carryTierId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/carry-type/carry-tier-detail.component").then(
				(m) => m.CarryTierDetailComponent,
			),
	},
	{
		path: "server/:serverId/carry-type/:carryTypeId/carry-tier/:carryTierId/difficulty/:difficultyId",
		canActivate: [authGuard],
		loadComponent: () =>
			import("./features/carry-type/carry-difficulty-detail.component").then(
				(m) => m.CarryDifficultyDetailComponent,
			),
	},
	{
		path: "**",
		redirectTo: "/dashboard",
	},
];
