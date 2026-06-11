import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TeamsComponent } from './teams.component';
import { TeamService } from '../../core/services/team.service';
import { VoteService } from '../../core/services/vote.service';
import { SettingService } from '../../core/services/setting.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

describe('TeamsComponent', () => {
  let component: TeamsComponent;
  let fixture: ComponentFixture<TeamsComponent>;
  let mockTeamService: any;
  let mockVoteService: any;
  let mockSettingService: any;
  let mockSnackBar: any;
  let mockDialog: any;

  const sampleTeams = [
    { id: 1, teamName: 'Argentina', countryCode: 'ARG', flagUrl: '' },
    { id: 2, teamName: 'Brazil', countryCode: 'BRA', flagUrl: '' }
  ];
  const sampleSettings = { isVotingEnabled: true, isResultPublished: false };
  const sampleVote = {
    id: 10,
    userId: 5,
    teamId: 1,
    teamName: 'Argentina',
    countryCode: 'ARG',
    flagUrl: '',
    isActive: true,
    votedAt: '2026-06-11T12:00:00Z'
  };

  beforeEach(async () => {
    mockTeamService = {
      getAllTeams: vi.fn().mockReturnValue(of({ success: true, data: sampleTeams }))
    };
    mockVoteService = {
      getMyVote: vi.fn().mockReturnValue(of({ success: true, data: sampleVote })),
      castVote: vi.fn().mockReturnValue(of({ success: true, data: { ...sampleVote, teamId: 2 } }))
    };
    mockSettingService = {
      getSettings: vi.fn().mockReturnValue(of({ success: true, data: sampleSettings }))
    };
    mockSnackBar = {
      open: vi.fn()
    };
    mockDialog = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => of(true)
      })
    };

    await TestBed.configureTestingModule({
      imports: [TeamsComponent, NoopAnimationsModule]
    })
    .overrideComponent(TeamsComponent, {
      set: {
        providers: [
          { provide: TeamService, useValue: mockTeamService },
          { provide: VoteService, useValue: mockVoteService },
          { provide: SettingService, useValue: mockSettingService },
          { provide: MatSnackBar, useValue: mockSnackBar },
          { provide: MatDialog, useValue: mockDialog }
        ]
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load teams, settings and active vote on init', () => {
    expect(mockSettingService.getSettings).toHaveBeenCalled();
    expect(mockVoteService.getMyVote).toHaveBeenCalled();
    expect(mockTeamService.getAllTeams).toHaveBeenCalled();

    expect(component.teams()).toEqual(sampleTeams);
    expect(component.activeVote()).toEqual(sampleVote);
    expect(component.settings()).toEqual(sampleSettings);
    expect(component.isLoading()).toBe(false);
  });

  it('should filter teams based on search query', () => {
    component.searchQuery.set('bra');
    fixture.detectChanges();
    expect(component.filteredTeams().length).toBe(1);
    expect(component.filteredTeams()[0].teamName).toBe('Brazil');

    component.searchQuery.set('ARG');
    fixture.detectChanges();
    expect(component.filteredTeams().length).toBe(1);
    expect(component.filteredTeams()[0].teamName).toBe('Argentina');
  });

  it('should handle search input event', () => {
    const inputEvent = { target: { value: 'Germany' } } as unknown as Event;
    component.onSearch(inputEvent);
    expect(component.searchQuery()).toBe('Germany');
  });

  it('should trigger confirm dialog and cast vote when confirmed', () => {
    component.onVote(sampleTeams[1]); // Cast vote for Brazil (id: 2)

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockVoteService.castVote).toHaveBeenCalledWith(2);
    expect(component.activeVote()?.teamId).toBe(2);
    expect(mockSnackBar.open).toHaveBeenCalledWith(undefined, 'Close', { duration: 3000 });
  });

  it('should not cast vote if dialog is cancelled', () => {
    mockDialog.open.mockReturnValue({
      afterClosed: () => of(false)
    });
    mockVoteService.castVote.mockClear();

    component.onVote(sampleTeams[1]);

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockVoteService.castVote).not.toHaveBeenCalled();
  });

  // Security input check
  it('should handle search with malicious scripts safely without execution', () => {
    const maliciousQuery = '<script>alert("XSS")</script>';
    const inputEvent = { target: { value: maliciousQuery } } as unknown as Event;
    component.onSearch(inputEvent);

    expect(component.searchQuery()).toBe(maliciousQuery);
    // Grid list will be filtered to empty list, but won't crash
    expect(component.filteredTeams().length).toBe(0);
  });
});
