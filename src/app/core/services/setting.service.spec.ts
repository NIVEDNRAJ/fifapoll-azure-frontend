import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { SettingService } from './setting.service';
import { Setting, ApiResponse } from '../models/api.models';

describe('SettingService', () => {
  let service: SettingService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SettingService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(SettingService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch settings via GET', () => {
    const mockSetting: Setting = {
      isVotingEnabled: true,
      isResultPublished: false
    };
    const mockResponse: ApiResponse<Setting> = {
      success: true,
      message: 'Settings fetched',
      data: mockSetting
    };

    service.getSettings().subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(mockSetting);
    });

    const req = httpMock.expectOne('/api/settings');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should update settings via PUT', () => {
    const updatedSetting: Setting = {
      isVotingEnabled: false,
      isResultPublished: true
    };
    const mockResponse: ApiResponse<Setting> = {
      success: true,
      message: 'Settings updated',
      data: updatedSetting
    };

    service.updateSettings(updatedSetting).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(updatedSetting);
    });

    const req = httpMock.expectOne('/api/settings');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedSetting);
    req.flush(mockResponse);
  });
});
