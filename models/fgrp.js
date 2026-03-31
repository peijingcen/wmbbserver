'use strict';

var mysql_query = require('../mysql/mysql_query');

//列表
module.exports.getFgrps = function(userAcco, callback) {
  mysql_query('SELECT wm_fgrp.fgrp, wm_fgrp.fgrpName FROM wm_fgrp '+
    'INNER JOIN wm_user ON wm_fgrp.`user` = wm_user.`user` '+
    'WHERE (wm_user.userAcco = ? OR (wm_user.mobi = ? AND wm_user.mobiBind = 1));',
    [userAcco, userAcco], callback);
};

//验证存在性
module.exports.existsFgrp = function(fgrpName, userAcco, callback) {
  mysql_query('SELECT 1 FROM wm_fgrp INNER JOIN wm_user ON wm_fgrp.`user` = wm_user.`user` '+
    'WHERE (wm_user.userAcco = ? OR (wm_user.mobi = ? AND wm_user.mobiBind = 1)) AND fgrpName = ?;',
    [userAcco, userAcco, fgrpName], callback);
};

//新建
module.exports.newFgrp = function(fgrpName, userAcco, callback) {
  mysql_query('INSERT INTO wm_fgrp (`user`, fgrpName ) SELECT `user`, ? FROM wm_user '+
    'WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1;',
    [fgrpName, userAcco, userAcco], callback);
};

//修改
module.exports.editFgrp = function(fgrp, fgrpName, userAcco, callback) {
  mysql_query('UPDATE `wm_fgrp` SET `fgrpName`=? ' +
    'WHERE `user`=(SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AND `fgrp`=?;',
    [fgrpName, userAcco, userAcco, fgrp], callback);
};

//删除前验证
module.exports.delCheck = function(fgrp, callback) {
  mysql_query('SELECT 1 FROM wm_frnd WHERE fgrp = ?;', [fgrp], callback);
};

//删除
module.exports.delFgrp = function(fgrp, userAcco, callback) {
  mysql_query('DELETE FROM `wm_fgrp` WHERE '+
    '`user`=(SELECT `user` FROM wm_user WHERE (userAcco = ? OR (mobi = ? AND mobiBind = 1)) LIMIT 1) AND `fgrp`= ?;',
    [userAcco, userAcco, fgrp], callback);
};
