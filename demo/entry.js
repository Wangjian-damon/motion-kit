// demo 打包入口：把 src 与零依赖静态审计引擎打成一个全局 MotionKit，供纯 HTML demo 使用
import MotionKit, * as api from '../src/vue/index.js';
import * as lintApi from '../src/lint.js';

window.MotionKit = MotionKit;
window.MK = api;
window.MKLint = lintApi;
