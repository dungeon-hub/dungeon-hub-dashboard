import { CommonModule } from "@angular/common";
import { Component, inject, type OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
	SkillEventControllerService,
	SkillEventModel,
} from "@dungeon-hub/api-client";

@Component({
	selector: "app-skill-event-list",
	standalone: true,
	imports: [CommonModule, RouterLink],
	template: `
		<div class="container mx-auto px-4 py-8 max-w-4xl">
			<div class="mb-8 flex items-center justify-between">
				<a [routerLink]="['/server', serverId]" class="btn btn-secondary">
					← Back to Server
				</a>
				<h2 class="text-3xl font-bold holographic">Skill Events</h2>
				<a
					[routerLink]="['/server', serverId, 'skill-event', 'create']"
					class="btn btn-primary"
				>
					Create Event
				</a>
			</div>

			@if (loading) {
				<div class="card text-center py-12">
					<div
						class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"
					></div>
					<p class="mt-4 text-gray-400">Loading...</p>
				</div>
			} @else if (error) {
				<div class="card text-center py-12">
					<p class="text-red-400">{{ error }}</p>
				</div>
			} @else if (events.length === 0) {
				<div class="card text-center py-12">
					<p class="text-gray-400">No skill events yet. Create the first one!</p>
				</div>
			} @else {
				<div class="space-y-4">
					@for (event of events; track event.id) {
						<a
							[routerLink]="['/server', serverId, 'skill-event', event.id]"
							class="card block hover:border-blue-500 transition-colors"
						>
							<div class="flex items-center justify-between">
								<div>
									<h3 class="text-xl font-semibold">{{ event.name }}</h3>
									<p class="text-sm text-gray-400">
										{{ event.skill }} ·
										{{ event.startAt | date: "medium" }} –
										{{ event.endAt | date: "medium" }}
									</p>
								</div>
								<span
									class="px-3 py-1 rounded-full text-sm"
									[class]="statusClass(event.status)"
								>
									{{ event.status }}
								</span>
							</div>
						</a>
					}
				</div>
			}
		</div>
	`,
})
export class SkillEventListComponent implements OnInit {
	private route = inject(ActivatedRoute);
	private skillEventService = inject(SkillEventControllerService);

	serverId!: string;
	events: SkillEventModel[] = [];
	loading = true;
	error: string | null = null;

	ngOnInit(): void {
		this.serverId = this.route.snapshot.paramMap.get("serverId")!;
		this.loadEvents();
	}

	private loadEvents(): void {
		this.loading = true;
		this.error = null;

		this.skillEventService.getSkillEvents(this.serverId).subscribe({
			next: (events) => {
				this.events = events;
				this.loading = false;
			},
			error: () => {
				this.error = "Couldn't load the skill events.";
				this.loading = false;
			},
		});
	}

	statusClass(status: SkillEventModel.StatusEnum): string {
		switch (status) {
			case SkillEventModel.StatusEnum.SCHEDULED:
				return "bg-blue-900 text-blue-300";
			case SkillEventModel.StatusEnum.ACTIVE:
				return "bg-green-900 text-green-300";
			case SkillEventModel.StatusEnum.FINISHED:
				return "bg-gray-700 text-gray-300";
			case SkillEventModel.StatusEnum.CANCELLED:
				return "bg-red-900 text-red-300";
		}
	}
}
