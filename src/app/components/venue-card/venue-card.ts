import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { VenueSpec } from '../../services/turf-data.service';

@Component({
  selector: 'app-venue-card',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './venue-card.html',
  styleUrl: './venue-card.scss',
})
export class VenueCard {
  readonly spec = input.required<VenueSpec>();
}
