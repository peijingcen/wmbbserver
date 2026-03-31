'use strict';

var mysql_query = require('../mysql/mysql_query');

//创建验证码
module.exports.newCapt = function(capt, callback) {
	console.log('capt='+capt);
    mysql_query('insert into wm_capt(capt, life) value (?, now() + interval 10 MINUTE + 0);',
        [capt], callback);
};

//删除验证码（修改有效期为0）
module.exports.deleteCapt = function(capi, callback) {
    mysql_query('update wm_capt set life = 0 where capi = ?;',
        [capi], callback);
};

//验证码校验
module.exports.checkCapt = function(capi, capt, callback) {
    mysql_query('select 1 from wm_capt where capi = ? and capt = ? and now() + 0 <= life;',
        [capi, capt], function(err, result) {
            if (err) {
                callback(false);
            }
            else {
                callback(result.length);
            }
        });
};
