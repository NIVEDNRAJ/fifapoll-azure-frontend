import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { SettingService } from '../../core/services/setting.service';
import { VoteService } from '../../core/services/vote.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let mockSettingService: any;
  let mockVoteService: any;
  let mockSnackBar: any;

  const sampleSettings = { id: 1, isVotingEnabled: true, isResultPublished: false };
  const sampleVoterDetails = [
    { id: 1, voterName: 'John', voterEmail: 'john@example.com', hasVoted: true, votedForTeam: 'Brazil' },
    { id: 2, voterName: 'Alice', voterEmail: 'alice@example.com', hasVoted: false, votedForTeam: null }
  ];

  beforeEach(async () => {
    mockSettingService = {
      getSettings: vi.fn().mockReturnValue(of({ success: true, data: sampleSettings })),
      updateSettings: vi.fn().mockReturnValue(of({ success: true, message: 'Settings updated', data: sampleSettings }))
    };
    mockVoteService = {
      getVoterDetails: vi.fn().mockReturnValue(of({ success: true, data: sampleVoterDetails }))
    };
    mockSnackBar = {
      open: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent, NoopAnimationsModule],
      providers: [
        provideRouter([]),
        { provide: SettingService, useValue: mockSettingService },
        { provide: VoteService, useValue: mockVoteService },
        { provide: MatSnackBar, useValue: mockSnackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load settings, audit list, and compute counts on init', () => {
    expect(mockSettingService.getSettings).toHaveBeenCalled();
    expect(mockVoteService.getVoterDetails).toHaveBeenCalled();
    expect(component.settings()).toEqual(sampleSettings);
    expect(component.voterCount()).toBe(2);
    expect(component.castCount()).toBe(1);
    expect(component.participationRate()).toBe(50);
    expect(component.isLoading()).toBe(false);
  });

  it('should call updateSettings when toggleVoting is triggered', () => {
    component.toggleVoting(false);

    expect(mockSettingService.updateSettings).toHaveBeenCalledWith({
      isVotingEnabled: false,
      isResultPublished: false
    });
  });

  it('should lock voting if toggleResults is enabled (business rule)', () => {
    component.toggleResults(true);

    expect(mockSettingService.updateSettings).toHaveBeenCalledWith({
      isVotingEnabled: false, // Enforced false when results are published
      isResultPublished: true
    });
  });
});
