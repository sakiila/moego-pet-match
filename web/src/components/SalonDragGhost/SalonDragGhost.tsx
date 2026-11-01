import styles from './SalonDragGhost.module.css';

/** 拖动中的客人：贴纸跟随手指，略微放大倾斜；不接收指针事件，便于判断落点。 */
export function SalonDragGhost({ x, y, stickerSrc }: { x: number; y: number; stickerSrc: string }) {
  return <img className={styles.ghost} src={stickerSrc} alt="" draggable={false} style={{ left: x, top: y }} />;
}
