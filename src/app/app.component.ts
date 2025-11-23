import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MementoMoriComponent } from "./components/memento-mori/memento-mori.component";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MementoMoriComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'memento-mori';
}
