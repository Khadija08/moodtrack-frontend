import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmotionalJournalComponent } from './emotional-journal.component';

describe('EmotionalJournalComponent', () => {
  let component: EmotionalJournalComponent;
  let fixture: ComponentFixture<EmotionalJournalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmotionalJournalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EmotionalJournalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
