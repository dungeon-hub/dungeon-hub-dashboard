import { CommonModule } from "@angular/common";
import { Component, inject, type OnInit } from "@angular/core";
import {
	FormBuilder,
	type FormGroup,
	ReactiveFormsModule,
	Validators,
} from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import {
	DiscordChannelControllerService,
	type DiscordChannelModel,
	SkillEventControllerService,
	type SkillEventCreationModel,
} from "@dungeon-hub/api-client";

@Component({
	selector: "app-skill-event-create",
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, RouterLink],
	template: `
		<div class="container mx-auto px-4 py-8 max-w-4xl">
			<div class="mb-8">
				<a
					[routerLink]="['/server', serverId, 'skill-events']"
					class="btn btn-secondary mb-4 inline-block"
				>
					← Back to List
				</a>
				<h2 class="text-3xl font-bold holographic">Create Skill Event</h2>
			</div>

			@if (loading) {
				<div class="card text-center py-12">
					<div
						class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"
					></div>
					<p class="mt-4 text-gray-400">Loading...</p>
				</div>
			} @else {
				<form [formGroup]="form" (ngSubmit)="save()">
					<div class="card">
						<h3 class="text-xl font-semibold mb-4">Event</h3>

						<div class="space-y-4">
							<div>
								<label class="label" for="name">Name</label>
								<input
									id="name"
									type="text"
									formControlName="name"
									class="input w-full"
									maxlength="100"
								/>
							</div>

							<div>
								<label class="label" for="skill">Skill</label>
								<select
									id="skill"
									formControlName="skill"
									class="input w-full"
								>
									@for (skill of skills; track skill) {
										<option [value]="skill">{{ skill }}</option>
									}
								</select>
							</div>

							<div>
								<label class="label" for="startAt">Start (your local time)</label>
								<input
									id="startAt"
									type="datetime-local"
									formControlName="startAt"
									class="input w-full"
								/>
							</div>

							<div>
								<label class="label" for="durationMinutes"
									>Duration (minutes)</label
								>
								<input
									id="durationMinutes"
									type="number"
									formControlName="durationMinutes"
									class="input w-full"
									min="1"
									max="43200"
								/>
								<p class="text-xs text-gray-400 mt-1">
									For example 60 = 1 hour, 720 = 12 hours, 4320 = 3 days,
									10080 = 7 days.
								</p>
							</div>

							<div>
								<label class="label" for="channelId"
									>Announcement channel</label
								>
								<select
									id="channelId"
									formControlName="channelId"
									class="input w-full"
								>
									@for (channel of channels; track channel.id) {
										<option [value]="channel.id">
											{{ channel.name }}
										</option>
									}
								</select>
								<p class="text-xs text-gray-400 mt-1">
									The bot posts the announcement message with the join/leave
									buttons into this channel.
								</p>
							</div>
						</div>

						@if (error) {
							<p class="text-red-400 mt-4">{{ error }}</p>
						}

						<div class="mt-6 flex gap-4">
							<button
								type="submit"
								class="btn btn-primary"
								[disabled]="form.invalid || saving"
							>
								{{ saving ? "Creating..." : "Create Event" }}
							</button>
							<a
								[routerLink]="['/server', serverId, 'skill-events']"
								class="btn btn-secondary"
							>
								Cancel
							</a>
						</div>
					</div>
				</form>
			}
		</div>
	`,
})
export class SkillEventCreateComponent implements OnInit {
	private route = inject(ActivatedRoute);
	private router = inject(Router);
	private formBuilder = inject(FormBuilder);
	private skillEventService = inject(SkillEventControllerService);
	private discordChannelService = inject(DiscordChannelControllerService);

	serverId!: string;
	form!: FormGroup;
	channels: DiscordChannelModel[] = [];
	skills = [
		"Combat",
		"Carpentry",
		"Foraging",
		"Taming",
		"Enchanting",
		"Farming",
		"Mining",
		"Alchemy",
		"Fishing",
	];
	loading = true;
	saving = false;
	error: string | null = null;

	ngOnInit(): void {
		this.serverId = this.route.snapshot.paramMap.get("serverId")!;

		this.form = this.formBuilder.group({
			name: ["", [Validators.required, Validators.maxLength(100)]],
			skill: [this.skills[5], Validators.required],
			startAt: ["", Validators.required],
			durationMinutes: [
				1440,
				[Validators.required, Validators.min(1), Validators.max(43200)],
			],
			channelId: [null, Validators.required],
		});

		this.discordChannelService.getAllChannels(this.serverId).subscribe({
			next: (channels) => {
				this.channels = channels;
				if (channels.length > 0) {
					this.form.patchValue({ channelId: channels[0].id });
				}
				this.loading = false;
			},
			error: () => {
				this.error = "Couldn't load the channels of this server.";
				this.loading = false;
			},
		});
	}

	save(): void {
		if (this.form.invalid) return;

		this.saving = true;
		this.error = null;

		const value = this.form.value;
		const startAt = new Date(value.startAt);

		if (Number.isNaN(startAt.getTime())) {
			this.error = "Please enter a valid start time.";
			this.saving = false;
			return;
		}

		const creationModel: SkillEventCreationModel = {
			name: value.name,
			skill: value.skill,
			startAt: startAt.toISOString(),
			durationMinutes: String(value.durationMinutes),
			channelId: String(value.channelId),
		};

		this.skillEventService
			.createSkillEvent(this.serverId, creationModel)
			.subscribe({
				next: (event) => {
					this.router.navigate([
						"/server",
						this.serverId,
						"skill-event",
						event.id,
					]);
				},
				error: () => {
					this.error =
						"Couldn't create the event. Please check your inputs and try again.";
					this.saving = false;
				},
			});
	}
}
