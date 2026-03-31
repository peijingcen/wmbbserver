'use strict';

var mysql_query = require('../mysql/mysql_query');

//新建
module.exports.newMoneyGiftCode = function(capt, Type, IsMGift, ID, callback) {
  mysql_query('insert into wm_moneygift(capt, life ,Type, moneyType, ID,createdatetime) value (?, now() + interval 10 MINUTE + 0, ?, ?, ?,now());',
    [capt, Type, IsMGift, ID], callback);
};

//删除验证码（修改有效期为0）
module.exports.deleteMoneyGiftCode = function(capi, money, mch_billno, callback) {
  mysql_query('update wm_moneygift set life = 0, money = ?, mch_billno = ? where capt = ?;',
    [money, mch_billno, capi], callback);
};


//验证码校验
module.exports.checkCode = function(capt, callback) {
  mysql_query('select moneyType from wm_moneygift where capt = ? and now() + 0 <= life;',
    [capt], function(err, result) {
      if (err) {
        callback(false);
      }
      else {
        callback(0,result.length);
      }
    });
};

module.exports.checkIsGift = function(user, callback) {
  mysql_query('select IFNULL(IsMGift,0) IsMGift, tb.wxtoken from wm_comp ta ' +
    'inner join wm_user tb on ta.comp = tb.comp ' +
    'where tb.user = ?;',
    [user], callback);
};

