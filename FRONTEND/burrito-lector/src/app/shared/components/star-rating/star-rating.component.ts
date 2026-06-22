import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, signal } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './star-rating.component.html',
  styleUrl: './star-rating.component.scss',
})
export class StarRatingComponent {
  @Input() value = 0;
  @Input() readonly = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Output() valueChange = new EventEmitter<number>();

  protected readonly hovered = signal<number | null>(null);
  protected readonly stars = [1, 2, 3, 4, 5];

  displayValue(star: number): boolean {
    const reference = this.hovered() ?? this.value;
    return star <= Math.round(reference);
  }

  onHover(star: number): void {
    if (this.readonly) return;
    this.hovered.set(star);
  }

  onLeave(): void {
    this.hovered.set(null);
  }

  onSelect(star: number): void {
    if (this.readonly) return;
    this.value = star;
    this.valueChange.emit(star);
  }
}
