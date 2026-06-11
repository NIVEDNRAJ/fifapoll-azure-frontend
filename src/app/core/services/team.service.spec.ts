import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TeamService } from './team.service';
import { Team, CreateTeam, ApiResponse } from '../models/api.models';

describe('TeamService', () => {
  let service: TeamService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TeamService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(TeamService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch all teams via GET', () => {
    const mockTeams: Team[] = [
      { id: 1, teamName: 'Argentina', countryCode: 'ARG', flagUrl: 'https://flagcdn.com/w320/ar.png' },
      { id: 2, teamName: 'Brazil', countryCode: 'BRA', flagUrl: 'https://flagcdn.com/w320/br.png' }
    ];
    const mockResponse: ApiResponse<Team[]> = {
      success: true,
      message: 'Teams fetched',
      data: mockTeams
    };

    service.getAllTeams().subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(mockTeams);
    });

    const req = httpMock.expectOne('/api/teams');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch team by ID via GET', () => {
    const mockTeam: Team = { id: 1, teamName: 'Argentina', countryCode: 'ARG', flagUrl: 'https://flagcdn.com/w320/ar.png' };
    const mockResponse: ApiResponse<Team> = {
      success: true,
      message: 'Team fetched',
      data: mockTeam
    };

    service.getTeamById(1).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(mockTeam);
    });

    const req = httpMock.expectOne('/api/teams/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create a team via POST', () => {
    const newTeam: CreateTeam = { teamName: 'France', countryCode: 'FRA', flagUrl: 'https://flagcdn.com/w320/fr.png' };
    const createdTeam: Team = { id: 3, ...newTeam };
    const mockResponse: ApiResponse<Team> = {
      success: true,
      message: 'Team created',
      data: createdTeam
    };

    service.createTeam(newTeam).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(createdTeam);
    });

    const req = httpMock.expectOne('/api/teams');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newTeam);
    req.flush(mockResponse);
  });

  it('should update a team via PUT', () => {
    const updateInfo: CreateTeam = { teamName: 'France Updated', countryCode: 'FRA', flagUrl: 'https://flagcdn.com/w320/fr.png' };
    const updatedTeam: Team = { id: 3, ...updateInfo };
    const mockResponse: ApiResponse<Team> = {
      success: true,
      message: 'Team updated',
      data: updatedTeam
    };

    service.updateTeam(3, updateInfo).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(updatedTeam);
    });

    const req = httpMock.expectOne('/api/teams/3');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateInfo);
    req.flush(mockResponse);
  });

  it('should delete a team via DELETE', () => {
    const mockResponse: ApiResponse<boolean> = {
      success: true,
      message: 'Team deleted',
      data: true
    };

    service.deleteTeam(3).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toBe(true);
    });

    const req = httpMock.expectOne('/api/teams/3');
    expect(req.request.method).toBe('DELETE');
    req.flush(mockResponse);
  });
});
