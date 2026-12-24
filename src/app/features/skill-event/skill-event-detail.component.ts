import { CommonModule } from "@angular/common";
import { Component, inject, type OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
	SkillEventControllerService,
	SkillEventModel,
	type SkillEventUpdateModel,
} from "@dungeon-hub/api-client";

@Component({
	selector: "app-skill-event-detail",
	standalone: true,
	imports: [CommonModule, RouterLink],
	template: `
		<div class="container mx-auto px-4 py-8 max-w-4xl">
			<div class="mb-8">
				<a
					[routerLink]="['/server', serverId, 'skill-events']"
					class="btn btn-secondary mb-4 inline-block"
				>
					← Back to List
				</a>
				<h2 class="text-3xl font-bold holographic">
					{{ event?.name ?? "Skill Event" }}
				</h2>
			</div>

			@if (loading) {
				<div class="card text-center py-12">
					<div
						class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"
					></div>
					<p class="mt-4 text-gray-400">Loading...</p>
				</div>
			} @else if (event) {
				<div class="card">
					<div class="space-y-3 text-sm">
						<p>
							<span class="text-gray-400">Skill:</span> {{ event.skill }}
						</p>
						<p>
							<span class="text-gray-400">Status:</span>
							<span
								[class]="statusClass(event.status)"
								class="px-2 py-0.5 rounded-full"
							>
								{{ event.status }}
							</span>
						</p>
						<p>
							<span class="text-gray-400">Start:</span>
							{{ event.startAt | date: "medium" }}
						</p>
						<p>
							<span class="text-gray-400">End:</span>
							{{ event.endAt | date: "medium" }}
						</p>
						<p>
							<span class="text-gray-400">Announcement channel:</span>
							#{{ event.channelId }}
						</p>
						@if (event.discordEventId) {
							<p>
								<span class="text-gray-400">Discord event:</span>
								<a
									[href]="
										'https://discord.com/events/' +
										serverId +
										'/' +
										event.discordEventId
									"
									target="_blank"
									class="text-blue-400 hover:underline"
								>
									Open in Discord
								</a>
							</p>
						}
					</div>

					@if (error) {
						<p class="text-red-400 mt-4">{{ error }}</p>
					}

					@if (canCancel) {
						<div class="mt-6">
							<button
								class="btn btn-danger"
								[disabled]="cancelling"
								(click)="cancel()"
							>
								{{ cancelling ? "Cancelling..." : "Cancel Event" }}
							</button>
						</div>
					}
				</div>
			} @else {
				<div class="card text-center py-12">
					<p class="text-gray-400">Event not found.</p>
				</div>
			}
		</div>
	`,
})
export class SkillEventDetailComponent implements OnInit {
	private route = inject(ActivatedRoute);
	private skillEventService = inject(SkillEventControllerService);

	serverId!: string;
	event: SkillEventModel | null = null;
	loading = true;
	cancelling = false;
	error: string | null = null;

	ngOnInit(): void {
		this.serverId = this.route.snapshot.paramMap.get("serverId")!;
		const eventId = this.route.snapshot.paramMap.get("eventId")!;

		this.skillEventService.getSkillEvent(this.serverId, eventId).subscribe({
			next: (event) => {
				this.event = event;
				this.loading = false;
			},
			error: () => {
				this.loading = false;
			},
		});
	}

	get canCancel(): boolean {
		return (
			this.event != null &&
			(this.event.status === SkillEventModel.StatusEnum.SCHEDULED ||
				this.event.status === SkillEventModel.StatusEnum.ACTIVE)
		);
	}

	cancel(): void {
		if (!this.event) return;

		this.cancelling = true;
		this.error = null;

		const updateModel: SkillEventUpdateModel = {
			status: SkillEventModel.StatusEnum.CANCELLED,
		};

		this.skillEventService
			.updateSkillEvent(this.serverId, this.event.id, updateModel)
			.subscribe({
				next: (event) => {
					this.event = event;
					this.cancelling = false;
				},
				error: () => {
					this.error = "Couldn't cancel the event.";
					this.cancelling = false;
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
