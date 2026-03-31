/**
 * Created by willwoo on 6/6/2017.
 */

'use strict';

var mysql_query = require('../mysql/mysql_query');
//获取备注
module.exports.getComms = function (userName, resp, callback) {
  mysql_query('SELECT ta.respComm, ta.resp, ta.`user`, tb.`name`, tb.userAcco, ta.comm, ta.commTime FROM wm_respComm ta ' +
    'INNER JOIN wm_user tb ON ta.`user` = tb.`user` LEFT JOIN wm_comp tc ON tb.comp = tc.comp ' +
    'LEFT JOIN wm_user td ON td.`user` = tc.admi AND tc.comp = td.comp ' +
    'WHERE ((tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) OR (td.userAcco = ? or (td.mobi = ? and td.mobiBind = 1))) ' +
    'AND ta.resp = ?', [userName, userName, userName, userName, resp], callback);
};

//添加备注
module.exports.makeComm = function(userName, resp, comm, callback) {
  mysql_query('select tb.respComm, ta.user from wm_user ta left join wm_respComm tb on tb.resp = ? and tb.user = ta.user ' +
    'where ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1);', [resp, userName, userName], function (err, result) {
    if (result[0].respComm) {
      mysql_query('update wm_respComm set comm = ?, commTime = NOW() where respComm = ?;', [comm, result[0].respComm], callback);
    }
    else {
      mysql_query('insert into wm_respComm (resp, user, comm, commTime) values (?, ?, ?, NOW());', [resp, result[0].user, comm], callback);
    }
  });
};
