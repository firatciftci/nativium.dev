use std::collections::HashMap;

use nativium_core::Core;
use nativium_core::layout::Paint;
use nativium_core::style::{ComputedStyle, Env};
use nativium_core::text::{Measured, TextMeasurer};
use nativium_core::values::{Len, Rgba};

#[link(wasm_import_module = "page")]
unsafe extern "C" {
    fn measure(text: *const u8, length: usize, size: f32, weight: u32, spacing: f32) -> f32;
}

#[unsafe(no_mangle)]
unsafe extern "Rust" fn __getrandom_v03_custom(
    _: *mut u8,
    _: usize,
) -> Result<(), getrandom::Error> {
    Err(getrandom::Error::UNSUPPORTED)
}

const ASCENT: f32 = 1.0;
const DESCENT: f32 = 0.303;

struct Canvas;

impl TextMeasurer for Canvas {
    fn measure(&self, text: &str, style: &ComputedStyle) -> Measured {
        let size = style.font_size;
        let width = unsafe {
            measure(
                text.as_ptr(),
                text.len(),
                size,
                u32::from(style.font_weight),
                style.letter_spacing,
            )
        };
        Measured {
            width,
            ascent: size * ASCENT,
            descent: size * DESCENT,
            line_height: size * (ASCENT + DESCENT),
            x_height: size * 0.5,
            avg_char_width: size * 0.5,
            max_char_width: size,
            vertical: 0.0,
            float_ascent: size * ASCENT,
            underline_position: size * 0.1,
            underline_thickness: size * 0.05,
            cap_height: size * 0.7,
            used: [0.0, 0.0],
        }
    }
}

pub struct Page {
    core: Core,
    boxes: Vec<f32>,
    text: Vec<u8>,
}

#[unsafe(no_mangle)]
pub extern "C" fn open() -> *mut Page {
    Box::into_raw(Box::new(Page {
        core: Core::new(Box::new(Canvas)),
        boxes: Vec::new(),
        text: Vec::new(),
    }))
}

#[unsafe(no_mangle)]
pub extern "C" fn reserve(length: usize) -> *mut u32 {
    Box::into_raw(vec![0_u32; length].into_boxed_slice()).cast()
}

#[unsafe(no_mangle)]
pub unsafe extern "C" fn apply(
    page: &mut Page,
    words: *mut u32,
    count: usize,
    text: *mut u32,
    size: usize,
) -> bool {
    let words = unsafe { Box::from_raw(std::ptr::slice_from_raw_parts_mut(words, count)) };
    let text = unsafe { Box::from_raw(std::ptr::slice_from_raw_parts_mut(text, size)) };
    let bytes = unsafe { std::slice::from_raw_parts(text.as_ptr().cast::<u8>(), size * 4) };
    let strings: Vec<String> = String::from_utf8_lossy(bytes)
        .split('\0')
        .map(str::to_owned)
        .collect();
    page.core.apply(&words, &strings).is_ok()
}

#[unsafe(no_mangle)]
pub extern "C" fn resize(page: &mut Page, width: f32, height: f32) {
    page.core.set_env(Env {
        width,
        height,
        dark: true,
        hover: true,
        coarse_pointer: false,
        scale: 2.0,
        ..page.core.env()
    });
}

#[unsafe(no_mangle)]
pub extern "C" fn update(page: &mut Page) -> u32 {
    page.core.update();
    page.core.rendered().len() as u32
}

#[derive(Clone, Copy)]
struct Place {
    x: f32,
    y: f32,
    opacity: f32,
    clip: [f32; 4],
}

#[unsafe(no_mangle)]
pub extern "C" fn read(page: &mut Page) -> usize {
    let Page { core, boxes, text } = page;
    boxes.clear();
    text.clear();
    let env = core.env();
    let root = Place {
        x: 0.0,
        y: 0.0,
        opacity: 1.0,
        clip: [0.0, 0.0, env.width, env.height],
    };
    let mut places: HashMap<u32, Place> = HashMap::new();
    for node in core.rendered() {
        let Some(style) = core.style(node.style_of) else {
            continue;
        };
        let above = node
            .parent
            .and_then(|parent| places.get(&parent).copied())
            .unwrap_or(root);
        let frame = node.frame;
        let x = above.x + frame.x;
        let y = above.y + frame.y;
        let bounds = [x, y, x + frame.width, y + frame.height];
        let visible = meet(above.clip, bounds);
        let shown = visible[0] < visible[2] && visible[1] < visible[3];
        if let Paint::Text {
            text: line,
            baseline,
            letter_spacing,
            ..
        } = &node.paint
        {
            if !shown {
                continue;
            }
            let start = text.len();
            text.extend_from_slice(line.as_bytes());
            boxes.extend([
                1.0,
                x,
                y + baseline,
                style.font_size,
                f32::from(style.font_weight),
                *letter_spacing,
            ]);
            color(boxes, style.color, above.opacity);
            boxes.extend(above.clip);
            boxes.extend([start as f32, line.len() as f32]);
            continue;
        }
        let opacity = above.opacity * style.opacity;
        let clip = if style.overflow_x == Default::default() {
            above.clip
        } else {
            visible
        };
        places.insert(
            node.id,
            Place {
                x,
                y,
                opacity,
                clip,
            },
        );
        let background = style.background_color.resolve(style.color);
        if !shown || background.a == 0.0 {
            continue;
        }
        boxes.extend([0.0, x, y, frame.width, frame.height]);
        boxes.push(length(style.border_radius[0][0], frame.width).min(frame.height / 2.0));
        color(boxes, background, opacity);
        boxes.extend(above.clip);
        boxes.extend([0.0; 2]);
    }
    boxes.len()
}

fn meet(a: [f32; 4], b: [f32; 4]) -> [f32; 4] {
    [
        a[0].max(b[0]),
        a[1].max(b[1]),
        a[2].min(b[2]),
        a[3].min(b[3]),
    ]
}

fn length(value: Len, basis: f32) -> f32 {
    value.px + value.pct / 100.0 * basis
}

fn color(out: &mut Vec<f32>, value: Rgba, opacity: f32) {
    out.extend([value.r, value.g, value.b, value.a * opacity]);
}

#[unsafe(no_mangle)]
pub extern "C" fn boxes(page: &Page) -> *const f32 {
    page.boxes.as_ptr()
}

#[unsafe(no_mangle)]
pub extern "C" fn text(page: &Page) -> *const u8 {
    page.text.as_ptr()
}
