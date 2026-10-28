// Scroll only the outline itself. scrollIntoView() also moves ancestor pages,
// which can pull a newly selected lesson out of the learner's reading position.
export function revealOutlineItem(container, element) {
    if (!container || !element || !container.contains(element)) return;
    const item = element.getBoundingClientRect(), viewport = container.getBoundingClientRect();
    if (container.scrollHeight > container.clientHeight) {
        if (item.top < viewport.top) container.scrollTop -= viewport.top - item.top + 8;
        else if (item.bottom > viewport.bottom) container.scrollTop += item.bottom - viewport.bottom + 8;
    }
    if (container.scrollWidth > container.clientWidth) {
        if (item.left < viewport.left) container.scrollLeft -= viewport.left - item.left + 8;
        else if (item.right > viewport.right) container.scrollLeft += item.right - viewport.right + 8;
    }
}
