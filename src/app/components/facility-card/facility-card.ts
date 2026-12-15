import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { FacilityFeature } from '../../services/turf-data.service';

@Component({
  selector: 'app-facility-card',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './facility-card.html',
  styleUrl: './facility-card.scss',
})
export class FacilityCard {
  readonly feature = input.required<FacilityFeature>();
}
