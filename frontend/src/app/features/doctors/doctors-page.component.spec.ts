import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { DepartmentDetailPageComponent } from '../departments/department-detail-page.component';
import { DoctorDetailPageComponent } from './doctor-detail-page.component';
import { DoctorsPageComponent } from './doctors-page.component';

describe('Doctors & Departments multi-department behavior (Spec 03)', () => {
  it('filters the doctors list by department slug', async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorsPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(DoctorsPageComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Dr. Rajesh Sharma');
    expect(el.textContent).toContain('Dr. Anita Verma');

    const obgButton = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Obstetrics & Gynecology'),
    );
    expect(obgButton).toBeTruthy();
    obgButton!.click();
    fixture.detectChanges();

    expect(el.textContent).toContain('Dr. Anita Verma');
    expect(el.textContent).not.toContain('Dr. Rajesh Sharma');
  });

  it('shows a multi-department doctor on both department detail pages', async () => {
    await TestBed.configureTestingModule({
      imports: [DepartmentDetailPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(DepartmentDetailPageComponent);
    for (const slug of ['general-medicine', 'emergency-and-trauma']) {
      fixture.componentRef.setInput('slug', slug);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect(el.textContent).toContain('Dr. Rajesh Sharma');
    }
  });

  it('shows both department names on a multi-department doctor profile page', async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorDetailPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(DoctorDetailPageComponent);
    fixture.componentRef.setInput('slug', 'dr-rajesh-sharma');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('General Medicine');
    expect(el.textContent).toContain('Emergency & Trauma');
  });
});
