/**
 * Created by willwoo on 6/6/2017.
 */

'use strict';

var mysql_query = require('../mysql/mysql_query');
//获取备注
module.exports.getComms = function (userName, repl, callback) {
  mysql_query('SELECT ta.replComm, ta.repl, ta.`user`, tb.`name`, tb.userAcco, ta.comm, ta.commTime FROM wm_replComm ta ' +
    'INNER JOIN wm_user tb ON ta.`user` = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user td ON td.`user` = tc.admi AND tc.comp = td.comp ' +
    'WHERE ((tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) OR (td.userAcco = ? or (td.mobi = ? and td.mobiBind = 1))) ' +
    'AND ta.repl = ?', [userName, userName, userName, userName, repl], callback);
};

//添加备注
module.exports.makeComm = function(userName, repl, comm, callback) {
  mysql_query('select tb.replComm, ta.user from wm_user ta left join wm_replComm tb on tb.repl = ? and tb.user = ta.user ' +
    'where ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1);', [repl, userName, userName], function (err, result) {
    if (result[0].replComm) {
      mysql_query('update wm_replComm set comm = ?, commTime = NOW() where replComm = ?;', [comm, result[0].replComm], callback);
    }
    else {
      mysql_query('insert into wm_replComm (repl, user, comm, commTime) values (?, ?, ?, NOW());', [repl, result[0].user, comm], callback);
    }
  });
};