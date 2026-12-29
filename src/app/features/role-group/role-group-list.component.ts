import { CommonModule } from "@angular/common";
import {
	ChangeDetectorRef,
	Component,
	inject,
	type OnInit,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, RouterLink } from "@angular/router";
import {
	DiscordRoleControllerService,
	DiscordRoleGroupControllerService,
	type DiscordRoleGroupModel,
	type DiscordRoleModel,
} from "@dungeon-hub/api-client";

@Component({
	selector: "app-role-group-list",
	standalone: true,
	imports: [CommonModule, RouterLink, FormsModule],
	template: `
    <div class="container mx-auto px-4 py-8">
      <div class="mb-8">
        <a [routerLink]="['/server', serverId]" class="btn btn-secondary mb-4 inline-block">
          ← Back to Server
        </a>
        <h2 class="text-3xl font-bold holographic">
          Role Groups
        </h2>
        <p class="text-gray-400 mt-2">
          Role groups automatically grant a group role to members who have a specific source role.
          If a member has the source role, they also receive the group role.
        </p>
      </div>

      @if (loadError) {
        <div class="card bg-red-900/20 border-red-500 mb-8">
          <div class="flex justify-between items-center">
            <p class="text-red-400">{{ loadError }}</p>
            <button (click)="loadData()" class="btn btn-secondary">
              Retry
            </button>
          </div>
        </div>
      }

      <div class="card">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-2xl font-semibold">Role Groups</h3>
          <button
            (click)="openCreateModal()"
            class="btn btn-primary"
          >
            ＋ New Role Group
          </button>
        </div>

        @if (roleGroups.length > 0) {
          <div class="space-y-4">
            @for (roleGroup of roleGroups; track roleGroup.id) {
              <div class="flex justify-between items-center p-4 bg-gray-700 rounded-lg">
                <div class="flex items-center gap-4">
                  <div>
                    <span class="text-lg font-semibold">
                      {{ roleLabel(roleGroup.discordRole) }}
                    </span>
                    <p class="text-sm text-gray-400">ID: {{ roleGroup.discordRole.id }}</p>
                  </div>
                  <span class="text-gray-400 text-xl">→</span>
                  <div>
                    <span class="text-lg font-semibold">
                      {{ roleLabel(roleGroup.roleGroup) }}
                    </span>
                    <p class="text-sm text-gray-400">ID: {{ roleGroup.roleGroup.id }}</p>
                  </div>
                </div>
                <button
                  (click)="openDeleteModal(roleGroup)"
                  class="btn btn-secondary text-red-400"
                >
                  Delete
                </button>
              </div>
            }
          </div>
        }

        @if (roleGroups.length === 0 && !loadError) {
          <p class="text-gray-400 text-center py-8">
            No role groups created yet. Click "New Role Group" to create one.
          </p>
        }
      </div>

      @if (showCreateModal) {
        <div
          class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          (click)="showCreateModal = false"
        >
          <div class="card max-w-md w-full mx-4" (click)="$event.stopPropagation()">
            <h3 class="text-xl font-semibold mb-4">Create New Role Group</h3>

            <div class="space-y-4">
              <div>
                <label class="label">Source Role *</label>
                <select
                  [(ngModel)]="newRoleGroup.discordRoleId"
                  class="input w-full"
                >
                  <option value="">Select a role...</option>
                  @for (role of knownRoles; track role.id) {
                    <option [value]="role.id">{{ roleOptionLabel(role) }}</option>
                  }
                </select>
                <input
                  [(ngModel)]="newRoleGroup.discordRoleCustomId"
                  type="text"
                  class="input mt-2"
                  placeholder="Or enter a custom Discord role ID"
                />
                <small class="text-gray-400">
                  Members with this role receive the group role.
                </small>
              </div>

              <div>
                <label class="label">Group Role *</label>
                <select
                  [(ngModel)]="newRoleGroup.roleGroupId"
                  class="input w-full"
                >
                  <option value="">Select a role...</option>
                  @for (role of knownRoles; track role.id) {
                    <option [value]="role.id">{{ roleOptionLabel(role) }}</option>
                  }
                </select>
                <input
                  [(ngModel)]="newRoleGroup.roleGroupCustomId"
                  type="text"
                  class="input mt-2"
                  placeholder="Or enter a custom Discord role ID"
                />
                <small class="text-gray-400">
                  This role is granted to members who have the source role.
                </small>
              </div>
            </div>

            @if (createError) {
              <p class="text-red-400 text-sm mt-4">{{ createError }}</p>
            }

            <div class="flex gap-3 mt-6">
              <button (click)="showCreateModal = false" class="btn btn-secondary flex-1">
                Cancel
              </button>
              <button
                (click)="createRoleGroup()"
                class="btn btn-primary flex-1"
                [disabled]="isCreating"
              >
                {{ isCreating ? 'Creating...' : 'Create' }}
              </button>
            </div>
          </div>
        </div>
      }

      @if (showDeleteModal && deletingRoleGroup) {
        <div
          class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          (click)="showDeleteModal = false"
        >
          <div class="card max-w-md w-full mx-4" (click)="$event.stopPropagation()">
            <h3 class="text-xl font-semibold mb-4 text-red-400">Delete Role Group</h3>

            <p class="mb-4">
              Are you sure you want to delete the role group
              <strong>{{ roleLabel(deletingRoleGroup.discordRole) }}</strong>
              →
              <strong>{{ roleLabel(deletingRoleGroup.roleGroup) }}</strong>?
            </p>
            <p class="text-sm text-gray-400 mb-4">
              Members will no longer automatically receive the group role through this entry.
            </p>

            @if (deleteError) {
              <p class="text-red-400 text-sm mb-4">{{ deleteError }}</p>
            }

            <div class="flex gap-3 mt-6">
              <button (click)="showDeleteModal = false" class="btn btn-secondary flex-1">
                Cancel
              </button>
              <button
                (click)="deleteRoleGroup()"
                class="btn btn-primary flex-1 bg-red-600 hover:bg-red-700"
                [disabled]="isDeleting"
              >
                {{ isDeleting ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class RoleGroupListComponent implements OnInit {
	private route = inject(ActivatedRoute);
	private roleGroupService = inject(DiscordRoleGroupControllerService);
	private roleService = inject(DiscordRoleControllerService);
	private cdr = inject(ChangeDetectorRef);

	serverId!: string;
	roleGroups: DiscordRoleGroupModel[] = [];
	knownRoles: DiscordRoleModel[] = [];
	loadError: string | null = null;

	showCreateModal = false;
	isCreating = false;
	createError: string | null = null;
	newRoleGroup = {
		discordRoleId: "",
		discordRoleCustomId: "",
		roleGroupId: "",
		roleGroupCustomId: "",
	};

	showDeleteModal = false;
	isDeleting = false;
	deleteError: string | null = null;
	deletingRoleGroup: DiscordRoleGroupModel | null = null;

	ngOnInit() {
		this.serverId = this.route.snapshot.params["serverId"];
		this.loadData();
	}

	loadData() {
		this.loadError = null;

		this.roleGroupService.getAllRoleGroups(this.serverId).subscribe({
			next: (groups) => {
				this.roleGroups = groups || [];
				this.cdr.detectChanges();
			},
			error: (err) => {
				this.loadError = "Failed to load role groups. Please try again.";
				console.error("Error loading role groups:", err);
				this.cdr.detectChanges();
			},
		});

		this.roleService.getAllRoles(this.serverId).subscribe({
			next: (roles) => {
				this.knownRoles = roles || [];
				this.cdr.detectChanges();
			},
			error: (err) => {
				console.error("Error loading roles:", err);
				this.cdr.detectChanges();
			},
		});
	}

	roleLabel(role: DiscordRoleModel): string {
		return role.nameSchema ? `${role.nameSchema} (${role.id})` : role.id;
	}

	roleOptionLabel(role: DiscordRoleModel): string {
		return role.nameSchema ? `${role.nameSchema} (${role.id})` : role.id;
	}

	openCreateModal() {
		this.newRoleGroup = {
			discordRoleId: "",
			discordRoleCustomId: "",
			roleGroupId: "",
			roleGroupCustomId: "",
		};
		this.createError = null;
		this.showCreateModal = true;
	}

	private resolvedDiscordRoleId(): string {
		return (
			this.newRoleGroup.discordRoleCustomId.trim() ||
			this.newRoleGroup.discordRoleId
		);
	}

	private resolvedRoleGroupId(): string {
		return (
			this.newRoleGroup.roleGroupCustomId.trim() ||
			this.newRoleGroup.roleGroupId
		);
	}

	private normalizeId(id: string): string {
		const normalized = id.trim().replace(/^0+/, "");
		return normalized === "" ? "0" : normalized;
	}

	private validateCreation(): string | null {
		const discordRoleId = this.resolvedDiscordRoleId();
		const roleGroupId = this.resolvedRoleGroupId();

		if (!discordRoleId || !roleGroupId) {
			return "Both a source role and a group role are required.";
		}

		if (!/^\d+$/.test(discordRoleId) || !/^\d+$/.test(roleGroupId)) {
			return "Role IDs must be numeric Discord role IDs.";
		}

		if (
			this.normalizeId(discordRoleId) === "0" ||
			this.normalizeId(roleGroupId) === "0"
		) {
			return "Role IDs must be positive Discord role IDs.";
		}

		if (this.normalizeId(discordRoleId) === this.normalizeId(roleGroupId)) {
			return "A role cannot be its own role group.";
		}

		const duplicate = this.roleGroups.some(
			(group) =>
				this.normalizeId(group.discordRole.id) ===
					this.normalizeId(discordRoleId) &&
				this.normalizeId(group.roleGroup.id) === this.normalizeId(roleGroupId),
		);
		if (duplicate) {
			return "This role group already exists.";
		}

		return null;
	}

	private toRoleModel(roleId: string): DiscordRoleModel {
		const known = this.knownRoles.find(
			(role) => this.normalizeId(role.id) === this.normalizeId(roleId),
		);
		if (known) {
			return known;
		}

		return {
			id: roleId,
			roleAction: "None",
			discordServerModel: { id: this.serverId },
		};
	}

	createRoleGroup() {
		if (this.isCreating) return;

		this.createError = this.validateCreation();
		if (this.createError) {
			this.cdr.detectChanges();
			return;
		}

		this.isCreating = true;

		this.roleGroupService
			.createNewRoleGroup(this.serverId, {
				discordRole: this.toRoleModel(this.resolvedDiscordRoleId()),
				roleGroup: this.toRoleModel(this.resolvedRoleGroupId()),
			})
			.subscribe({
				next: () => {
					this.showCreateModal = false;
					this.isCreating = false;
					this.loadData();
				},
				error: (err) => {
					this.createError =
						err.error?.message || "Failed to create role group";
					this.isCreating = false;
					this.cdr.detectChanges();
				},
			});
	}

	openDeleteModal(roleGroup: DiscordRoleGroupModel) {
		this.deletingRoleGroup = roleGroup;
		this.deleteError = null;
		this.showDeleteModal = true;
	}

	deleteRoleGroup() {
		if (!this.deletingRoleGroup || this.isDeleting) return;

		this.isDeleting = true;
		this.deleteError = null;

		this.roleGroupService
			.deleteById5(this.serverId, this.deletingRoleGroup.id)
			.subscribe({
				next: () => {
					this.showDeleteModal = false;
					this.deletingRoleGroup = null;
					this.isDeleting = false;
					this.loadData();
				},
				error: (err) => {
					this.deleteError =
						err.error?.message || "Failed to delete role group";
					this.isDeleting = false;
					this.cdr.detectChanges();
				},
			});
	}
}
