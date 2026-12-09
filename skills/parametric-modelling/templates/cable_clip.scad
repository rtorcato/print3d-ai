// Cable clip: a base tab with two screw holes and a snap-in ring.
// Export: openscad -o output/cable_clip.stl cable_clip.scad
// Override a parameter: openscad -D cable_d=8 -o output/cable_clip.stl cable_clip.scad
// Works on OpenSCAD 2021.01 and later; uses no newer language features.

// --- Parameters (mm) ---
cable_d = 6.0;       // cable diameter
clearance = 0.4;     // added to the cable diameter so it fits after printing
wall = 2.0;          // ring wall thickness
width = 10.0;        // clip width along the cable
length = 40.0;       // base tab length, end to end
base_t = 3.0;        // base tab thickness
hole_d = 4.0;        // screw hole diameter
hole_inset = 6.0;    // screw hole centre from each end of the tab
opening = 0.8 * cable_d; // gap at the top of the ring the cable snaps through
// -----------------------

$fn = 96;
r_in = (cable_d + clearance) / 2;
r_out = r_in + wall;
axis_z = base_t + r_in;
eps = 0.01;

assert(opening < 2 * r_in, "opening must be narrower than the bore");
assert(length / 2 - hole_inset - hole_d / 2 > r_out, "screw holes would cut the ring");

difference() {
    union() {
        translate([-length / 2, -width / 2, 0]) cube([length, width, base_t]);
        translate([0, width / 2, axis_z]) rotate([90, 0, 0]) cylinder(r = r_out, h = width);
    }
    translate([0, width / 2 + eps, axis_z]) rotate([90, 0, 0]) cylinder(r = r_in, h = width + 2 * eps);
    translate([-opening / 2, -width / 2 - eps, axis_z]) cube([opening, width + 2 * eps, r_out + 1]);
    for (x = [-(length / 2 - hole_inset), length / 2 - hole_inset])
        translate([x, 0, -eps]) cylinder(d = hole_d, h = base_t + 2 * eps);
}
