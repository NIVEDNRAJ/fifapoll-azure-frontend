import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MyVoteComponent } from './my-vote.component';
import { VoteService } from '../../core/services/vote.service';
import { SettingService } from '../../core/services/setting.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

describe('MyVoteComponent', () => {
  let component: MyVoteComponent;
  let fixture: ComponentFixture<MyVoteComponent>;
  let mockVoteService: any;
  let mockSettingService: any;
  let mockSnackBar: any;
  let mockDialog: any;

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
  const sampleSettings = { isVotingEnabled: true, isResultPublished: false };

  beforeEach(async () => {
    mockVoteService = {
      getMyVote: vi.fn().mockReturnValue(of({ success: true, data: sampleVote })),
      revokeVote: vi.fn().mockReturnValue(of({ success: true, message: 'Vote revoked successfully', data: true }))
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
      imports: [MyVoteComponent, NoopAnimationsModule],
      providers: [
        provideRouter([])
      ]
    })
    .overrideComponent(MyVoteComponent, {
      set: {
        providers: [
          { provide: VoteService, useValue: mockVoteService },
          { provide: SettingService, useValue: mockSettingService },
          { provide: MatSnackBar, useValue: mockSnackBar },
          { provide: MatDialog, useValue: mockDialog }
        ]
      }
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyVoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load settings and active vote on init', () => {
    expect(mockSettingService.getSettings).toHaveBeenCalled();
    expect(mockVoteService.getMyVote).toHaveBeenCalled();
    expect(component.activeVote()).toEqual(sampleVote);
    expect(component.settings()).toEqual(sampleSettings);
    expect(component.isLoading()).toBe(false);
  });

  it('should display empty state if no active vote exists', () => {
    mockVoteService.getMyVote.mockReturnValue(of({ success: true, data: null }));
    const newFixture = TestBed.createComponent(MyVoteComponent);
    const newComponent = newFixture.componentInstance;
    newFixture.detectChanges();

    expect(newComponent.activeVote()).toBeNull();
  });

  it('should prompt confirm dialog and revoke vote when confirmed', () => {
    component.onRevoke();

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockVoteService.revokeVote).toHaveBeenCalled();
    expect(component.activeVote()).toBeNull();
    expect(mockSnackBar.open).toHaveBeenCalledWith('Vote revoked successfully', 'Close', { duration: 3000 });
  });

  it('should not revoke vote if dialog is cancelled', () => {
    mockDialog.open.mockReturnValue({
      afterClosed: () => of(false)
    });
    mockVoteService.revokeVote.mockClear();

    component.onRevoke();

    expect(mockDialog.open).toHaveBeenCalled();
    expect(mockVoteService.revokeVote).not.toHaveBeenCalled();
    expect(component.activeVote()).toEqual(sampleVote);
  });
});
