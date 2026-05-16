import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StabilityProgressComponent } from './stability-progress.component';

describe('StabilityProgressComponent', () => {
  let component: StabilityProgressComponent;
  let fixture: ComponentFixture<StabilityProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StabilityProgressComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(StabilityProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
