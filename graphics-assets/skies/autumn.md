# Sky: Autumn (`skyStyle: 'autumn'`, Autumn Valley)

[← Skies](../07-skies.md)

Builds on the sunset. Where it says "as for the …" or "like the …'s", the detail is in that style's file: [sunset](sunset.md), [desert](desert.md).

Painted the way anime backgrounds paint an autumn evening, to sit with the valley's red and gold trees and the mountains in front of it (see [Style references](../style-references.md)). In Japan fish scales, uroko-gumo, and sardines, iwashi-gumo, are the clouds of an autumn sky: cirrocumulus, high up, in rows of small cloudlets.

- **Gradient:** from an indigo overhead, the region's violet deepened as the evening comes on, through the violet, a dusky rose and the region's orange to apricot and the pale gold along the horizon. The sky glows warm around the sun in an ellipse about twice as wide as it's tall, smaller than the sunset's: pale gold close to it and peach further out. As with the sunset, the region's own sky colours aren't changed.
- **Sun:** low on the left above the mountains, the side the light on the trees and the mountains comes from. It's a little larger than the desert's. Its disc turns from cream at the top to peach toward the bottom. Its bloom reaches three and a half radii, and its glare is a little weaker than the desert's: an evening sun, lower and less blinding.
- **Clouds:** fish scales, a field of small rounded cloudlets in rows, on a deck seen in perspective like the sunset's, from two-fifths of the way up the sky to the top. They're bigger overhead and smaller, flatter and closer together toward the horizon, and they fade out where their rows would be only a few pixels apart.
  - **Rows:** the rows run a little askew and wave. Every other row is shifted by half a cloudlet, give or take, and each cloudlet is nudged from its place and made a little bigger or smaller, so the pattern doesn't look ruled. Where the cloudlets are big they run together into clumps, with lumpy edges.
  - **Sheets:** the field comes in sheets that point toward the sun, the way bands of cloud seem to meet at a point on the horizon in perspective. Where a sheet thins out, its cloudlets shrink and go, and the sky is kept clear around the sun.
  - **Light:** the low sun lights them from the side. Each cloudlet is shaded only by itself, not by the cloudlets between it and the sun, so the small ones are lit nearly all over and the bigger clumps fall into shade on their far sides.
  - **Tones:** three flat tones, as for the sunset. The shade is a soft violet: the sky's colour behind it turned toward a misty mauve. The lit tone goes with the distance from the sun: gold near it, then orange, then the evening's pink further off. A pale rim runs along the edges turned to the sun.
  - **Brush:** as for the sunset.
  - **Haze:** as for the sunset, the clouds low down are darker and sink into the glow, below about three-fifths of the way up the sky.
- **No birds:** crows flying home to roost and a line of wild geese belong to an autumn evening in Japan (see the references), but the sky is painted once and stays still, so they'd hang frozen in it.
- **Tilt:** as for the sunset, the screen's corners are filled with the gradient and glow, and the clouds run on into them mirrored. The clouds thin out toward the top of the sky, so they don't end in a hard edge.
- **Other regions:** any deck can use the fish scales: `scales` in a style's `deck` paints them in place of the noise. `own`, `body`, `shade`, `tint` and `near` are new deck settings any style can use too; a deck without them paints as before.

In a headless browser at phone density, at sizes from a phone's to a 4:3 tablet's, the sky took about 75 to 125 ms to paint the first time and about 20 to 65 ms after that, the most at the tablet's size, where the sky is tallest. Painted alongside the sunset's in the same runs, it took about as long at a phone's size and a 16:9 screen's, and about a quarter longer at the tablet's. At a density of 1 it took 13 to 55 ms, and 60 to 110 ms the first time. The old sky took 1 to 9 ms.
