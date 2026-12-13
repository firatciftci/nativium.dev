#![allow(non_snake_case, clippy::missing_safety_doc)]

pub unsafe fn WebPEncodeLosslessRGBA(
    _: *const u8,
    _: i32,
    _: i32,
    _: i32,
    _: &mut *mut u8,
) -> usize {
    0
}

pub unsafe fn WebPEncodeRGBA(
    _: *const u8,
    _: i32,
    _: i32,
    _: i32,
    _: f32,
    _: &mut *mut u8,
) -> usize {
    0
}

pub unsafe fn WebPFree(_: *mut core::ffi::c_void) {}
