// demo 打包入口：把 src、静态审计引擎与一句话编排引擎打成一个全局包，供纯 HTML demo 使用
import MotionKit, * as api from '../src/vue/index.js';
import * as lintApi from '../src/lint.js';
import * as composerApi from '../src/composer.js';

window.MotionKit = MotionKit;
window.MK = api;
window.MKLint = lintApi;
window.MKComposer = composerApi;
