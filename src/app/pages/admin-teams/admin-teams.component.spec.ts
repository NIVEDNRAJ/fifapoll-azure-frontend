import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AdminTeamsComponent } from './admin-teams.component';
import { TeamService } from '../../core/services/team.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

describe('AdminTeamsComponent', () => {
  let component: AdminTeamsComponent;
  let fixture: ComponentFixture<AdminTeamsComponent>;
  let mockTeamService: any;
  let mockSnackBar: any;
  let mockDialog: any;

  const sampleTeams = [
    { id: 1, teamName: 'Argentina', countryCode: 'ARG', flagUrl: '' },
    { id: 2, teamName: 'Brazil', countryCode: 'BRA', flagUrl: '' }
  ];

  beforeEach(async () => {
    mockTeamService = {
      getAllTeams: vi.fn().mockReturnValue(of({ success: true, data: sampleTeams })),
      createTeam: vi.fn().mockReturnValue(of({ success: true, message: 'Team created' })),
      updateTeam: vi.fn().mockReturnValue(of({ success: true, message: 'Team updated' })),
      deleteTeam: vi.fn().mockReturnValue(of({ success: true, message: 'Team deleted' }))
    };
    mockSnackBar = {
      open: vi.fn()
    };
    mockDialog = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => of({ teamName: 'Germany', countryCode: 'GER', flagUrl: '' })
      })
    };

    await TestBed.configureTestingModule({
      imports: [AdminTeamsComponent, NoopAnimationsModule]
    })
    .overrideComponent(AdminTeamsComponent, {
      set: {
        providers: [
          { provide: TeamService, useValue: mockTeamService },
          { provide: MatSnackBar, useValue: mockSnackBar },
          { provide: MatDialog, useValue: mockDialog }
        ]
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminTeamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load teams on init', () => {
    expect(mockTeamService.getAllTeams).toHaveBeenCalled();
    expect(component.teams()).toEqual(sampleTeams);
  });

  it('should call createTeam when adding a team', () => {
    component.onAddTeam();

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockTeamService.createTeam).toHaveBeenCalledWith({
      teamName: 'Germany',
      countryCode: 'GER',
      flagUrl: ''
    });
    expect(mockSnackBar.open).toHaveBeenCalledWith('Team created', 'Close', { duration: 3000 });
  });

  it('should call updateTeam when editing a team', () => {
    component.onEditTeam(sampleTeams[0]);

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockTeamService.updateTeam).toHaveBeenCalledWith(1, {
      teamName: 'Germany',
      countryCode: 'GER',
      flagUrl: ''
    });
    expect(mockSnackBar.open).toHaveBeenCalledWith('Team updated', 'Close', { duration: 3000 });
  });

  it('should call deleteTeam when deleting a team and confirmed', () => {
    mockDialog.open.mockReturnValue({
      afterClosed: () => of(true) // Confirmed
    });

    component.onDeleteTeam(sampleTeams[0]);

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockTeamService.deleteTeam).toHaveBeenCalledWith(1);
    expect(mockSnackBar.open).toHaveBeenCalledWith('Team deleted', 'Close', { duration: 3000 });
  });
});
